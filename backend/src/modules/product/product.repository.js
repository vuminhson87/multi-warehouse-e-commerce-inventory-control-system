// Repository sản phẩm: catalog chỉ hiện isActive=true; ngừng bán chỉ soft-discontinue để giữ lịch sử đơn.

import { getAvailableByProduct, syncAllLowStockAlerts } from '../inventory/inventory.repository.js'
import { SEED_WAREHOUSES } from '../../../prisma/seed-data.js'
import { AppError, ErrorCodes, validationError } from '../../shared/errors.js'

function mapProduct(row, available = 0) {
    return {
        id: row.id,
        sku: row.sku,
        name: row.name,
        category: row.category,
        price: Number(row.price),
        description: row.description,
        imageUrl: row.imageUrl ?? null,
        isActive: row.isActive,
        discontinuedAt: row.discontinuedAt ?? null,
        available,
        inStock: row.isActive && available > 0,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    }
}

function assertPositivePrice(price, field = 'price') {
    const num = typeof price === 'string' ? Number(price) : price
    if (typeof num !== 'number' || !Number.isFinite(num) || num <= 0) {
        throw validationError([{ field, reason: 'Giá sản phẩm phải là số dương.' }])
    }
    return num
}

function assertNonEmptyString(value, field, maxLength = 200) {
    if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maxLength) {
        throw validationError([
            { field, reason: `Không được để trống và tối đa ${maxLength} ký tự.` },
        ])
    }
    return value.trim()
}

export async function listActiveProducts(
    client,
    { search = '', category = '', page = 1, limit = 24 } = {}
) {
    const trimmedSearch = String(search ?? '').trim()
    const trimmedCategory = String(category ?? '').trim()

    const where = {
        isActive: true,
        ...(trimmedCategory
            ? { category: { equals: trimmedCategory, mode: 'insensitive' } }
            : {}),
        ...(trimmedSearch
            ? {
                  OR: [
                      { name: { contains: trimmedSearch, mode: 'insensitive' } },
                      { category: { contains: trimmedSearch, mode: 'insensitive' } },
                  ],
              }
            : {}),
    }

    const [total, products] = await Promise.all([
        client.product.count({ where }),
        client.product.findMany({
            where,
            orderBy: { id: 'asc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
    ])

    const availableMap = await getAvailableByProduct(
        client,
        products.map((p) => p.id)
    )

    return {
        total,
        page,
        limit,
        items: products.map((p) => mapProduct(p, availableMap.get(p.id) ?? 0)),
    }
}

export async function findProductById(client, productId, { includeInactive = false } = {}) {
    const product = await client.product.findUnique({ where: { id: productId } })

    if (!product || (!includeInactive && !product.isActive)) {
        return null
    }

    const availableMap = await getAvailableByProduct(client, [product.id])
    return mapProduct(product, availableMap.get(product.id) ?? 0)
}

// Lấy giá/tên chuẩn từ DB khi checkout để tạo snapshot, không tin dữ liệu client gửi lên.
export async function findActiveProductsForCheckout(client, productIds) {
    const uniqueIds = [...new Set(productIds)]
    const products = await client.product.findMany({
        where: { id: { in: uniqueIds } },
    })

    const byId = new Map(products.map((p) => [p.id, p]))
    const unavailableIds = uniqueIds.filter((id) => {
        const p = byId.get(id)
        return !p || !p.isActive
    })

    if (unavailableIds.length > 0) {
        throw new AppError(
            ErrorCodes.PRODUCT_UNAVAILABLE,
            'Có sản phẩm không tồn tại hoặc đã ngừng kinh doanh.',
            unavailableIds.map((id) => ({
                field: `product:${id}`,
                reason: 'Sản phẩm không khả dụng.',
            }))
        )
    }

    return uniqueIds.map((id) => {
        const p = byId.get(id)
        return {
            id: p.id,
            sku: p.sku,
            name: p.name,
            price: Number(p.price),
            isActive: p.isActive,
        }
    })
}

// Tạo sản phẩm mới và khởi tạo sẵn dòng tồn kho cho tất cả các kho.
export async function createProduct(
    tx,
    { sku, name, category, price, description = '', imageUrl = null, warehouseIds }
) {
    const cleanName = assertNonEmptyString(name, 'name', 200)
    const cleanCategory = assertNonEmptyString(category, 'category', 80)
    const cleanPrice = assertPositivePrice(price, 'price')
    const cleanSku =
        sku !== undefined && sku !== null
            ? assertNonEmptyString(sku, 'sku', 40)
            : `SKU-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    const product = await tx.product.create({
        data: {
            sku: cleanSku,
            name: cleanName,
            category: cleanCategory,
            price: cleanPrice,
            description: String(description ?? ''),
            imageUrl,
            isActive: true,
        },
    })

    const targetWarehouses =
        Array.isArray(warehouseIds) && warehouseIds.length > 0
            ? warehouseIds
            : (await tx.warehouse.findMany({ select: { id: true } })).map((w) => w.id)

    const fallbackWarehouses =
        targetWarehouses.length > 0 ? targetWarehouses : SEED_WAREHOUSES.map((w) => w.id)

    await tx.inventory.createMany({
        data: fallbackWarehouses.map((warehouseId) => ({
            warehouseId,
            productId: product.id,
            onHand: 0,
            reserved: 0,
            lowStockThreshold: 0,
        })),
        skipDuplicates: true,
    })

    await syncAllLowStockAlerts(tx, { productIds: [product.id] })

    return mapProduct(product, 0)
}

export async function updateProduct(tx, productId, { name, category, price, description, imageUrl }) {
    const data = {}
    if (name !== undefined) data.name = assertNonEmptyString(name, 'name', 200)
    if (category !== undefined) data.category = assertNonEmptyString(category, 'category', 80)
    if (price !== undefined) data.price = assertPositivePrice(price, 'price')
    if (description !== undefined) data.description = String(description)
    if (imageUrl !== undefined) data.imageUrl = imageUrl

    const updated = await tx.product.update({
        where: { id: productId },
        data,
    })

    const availableMap = await getAvailableByProduct(tx, [productId])
    return mapProduct(updated, availableMap.get(productId) ?? 0)
}

export async function discontinueProduct(tx, productId) {
    const updated = await tx.product.update({
        where: { id: productId },
        data: { isActive: false, discontinuedAt: new Date() },
    })

    const availableMap = await getAvailableByProduct(tx, [productId])
    return mapProduct(updated, availableMap.get(productId) ?? 0)
}

export async function activateProduct(tx,productId) {
 const updated=await tx.product.update({where:{id:productId},data:{isActive:true,discontinuedAt:null}})
 const available=await getAvailableByProduct(tx,[productId])
 return mapProduct(updated,available.get(productId)??0)
}

import crypto from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import prisma from '../../db/prisma.js'
import {
    CacheKeys,
    getOrSetCache,
    invalidateProductCache,
    loadCacheConfig,
} from '../../db/redis.js'
import { runInTransaction } from '../../db/transaction.js'
import { AppError, ErrorCodes, validationError } from '../../shared/errors.js'
import { paging, validateBody } from '../../shared/request.validator.js'
import { parsePositiveIntId } from '../order/order.validator.js'
import { AuditAction, AuditTargetType, writeAdminAuditLog } from '../audit/audit.repository.js'
import {
    activateProduct,
    createProduct,
    discontinueProduct,
    findProductById,
    listActiveProducts,
    updateProduct,
} from './product.repository.js'

const ASSET_ORIGIN = 'https://storefront.invalid'
const PRODUCT_FIELDS = ['name', 'category', 'price', 'description', 'imageUrl']

export const UPLOADS_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../../uploads'
)
const PRODUCT_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'products')

function detectImageExtension(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null
    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
    ) {
        return 'png'
    }
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return 'jpg'
    }
    if (
        buffer.subarray(0, 4).toString('ascii') === 'GIF8' &&
        (buffer[4] === 0x37 || buffer[4] === 0x39) &&
        buffer[5] === 0x61
    ) {
        return 'gif'
    }
    if (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
        return 'webp'
    }
    return null
}

export function normalizeProductImageUrl(value, field = 'imageUrl') {
    if (value === undefined) return undefined
    if (value === null) return null
    if (typeof value !== 'string') {
        throw validationError([{ field, reason: 'Đường dẫn ảnh phải là chuỗi ký tự.' }])
    }

    const trimmed = value.trim()
    if (!trimmed) return null
    if (trimmed.length > 500) {
        throw validationError([{ field, reason: 'Đường dẫn ảnh tối đa 500 ký tự.' }])
    }

    let parsed
    try {
        parsed = new URL(trimmed, ASSET_ORIGIN)
    } catch {
        throw validationError([{ field, reason: 'Đường dẫn ảnh không hợp lệ.' }])
    }

    const isInternal =
        (trimmed.startsWith('/images/') || trimmed.startsWith('/uploads/')) &&
        parsed.origin === ASSET_ORIGIN &&
        (parsed.pathname.startsWith('/images/') || parsed.pathname.startsWith('/uploads/'))
    const isExternal =
        /^https?:\/\//i.test(trimmed) &&
        (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
        !parsed.username &&
        !parsed.password

    if (!isInternal && !isExternal) {
        throw validationError([
            { field, reason: 'Đường dẫn ảnh phải là URL http(s) hoặc /images/, /uploads/ hợp lệ.' },
        ])
    }

    return trimmed
}

function validateProductPayload(body, creating) {
    validateBody(body, PRODUCT_FIELDS)
    if (creating && PRODUCT_FIELDS.slice(0, 3).some((key) => body[key] === undefined)) {
        throw validationError([{ field: 'product', reason: 'Thieu ten, danh muc hoac gia.' }])
    }
    if (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 10000)) {
        throw validationError([{ field: 'description', reason: 'Mo ta toi da 10000 ky tu.' }])
    }
    if (
        body.price !== undefined &&
        ((typeof body.price !== 'number' && typeof body.price !== 'string') ||
            !/^\d+(\.\d{1,2})?$/.test(String(body.price)) ||
            Number(body.price) <= 0 ||
            Number(body.price) > 9999999999999.99)
    ) {
        throw validationError([{ field: 'price', reason: 'Gia duong, toi da 2 chu so thap phan.' }])
    }
    if (body.imageUrl !== undefined) {
        body.imageUrl = normalizeProductImageUrl(body.imageUrl, 'imageUrl')
    }
}

async function assertProductExists(tx, id) {
    if (!(await tx.product.findUnique({ where: { id } }))) {
        throw new AppError(ErrorCodes.PRODUCT_UNAVAILABLE, 'San pham khong ton tai.')
    }
}

export async function attachStock(client, items, warehouseId) {
    const rows = await client.inventory.findMany({
        where: { warehouseId, productId: { in: items.map((p) => p.id) } },
        select: { productId: true, onHand: true, reserved: true },
    })
    return items.map((p) => ({
        ...p,
        price: Number(p.price),
        status: p.isActive ? 'ACTIVE' : 'DISCONTINUED',
        maxAvailable: Math.max(
            0,
            ...rows.filter((r) => r.productId === p.id).map((r) => r.onHand - r.reserved)
        ),
    }))
}

export async function listManagementProducts(query, warehouseId) {
    const { page, limit, search } = paging(query)
    const where = search
        ? {
              OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { category: { contains: search, mode: 'insensitive' } },
              ],
          }
        : {}
    const [total, items] = await prisma.$transaction([
        prisma.product.count({ where }),
        prisma.product.findMany({
            where,
            orderBy: { id: 'asc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
    ])
    return { total, page, limit, items: await attachStock(prisma, items, warehouseId) }
}

export async function getPublicProductAvailability(rawProductIds) {
    if (typeof rawProductIds !== 'string' || !rawProductIds.trim() || rawProductIds.length > 1000) {
        throw validationError([{ field: 'productIds', reason: 'Danh sách productIds không hợp lệ.' }])
    }
    const productIds = [
        ...new Set(rawProductIds.split(',').map((value) => parsePositiveIntId(value, 'productId'))),
    ]
    if (productIds.length > 50) {
        throw validationError([{ field: 'productIds', reason: 'Tối đa 50 sản phẩm.' }])
    }

    const [warehouses, rows] = await Promise.all([
        prisma.warehouse.findMany({ select: { id: true, name: true }, orderBy: { id: 'asc' } }),
        prisma.inventory.findMany({
            where: { productId: { in: productIds } },
            select: { warehouseId: true, productId: true, onHand: true, reserved: true },
        }),
    ])

    return {
        warehouses,
        items: rows.map((row) => ({
            warehouseId: row.warehouseId,
            productId: row.productId,
            available: Math.max(0, row.onHand - row.reserved),
        })),
    }
}

export async function getPublicCatalog(rawQuery) {
    const query = paging(rawQuery)
    const { catalogTtlSeconds } = loadCacheConfig()
    return getOrSetCache(CacheKeys.catalogList(query), catalogTtlSeconds, async () => {
        const result = await listActiveProducts(prisma, query)
        result.items = await attachStock(prisma, result.items)
        return result
    })
}

export async function getPublicProductDetail(rawId) {
    const productId = parsePositiveIntId(rawId, 'productId')
    const { catalogTtlSeconds } = loadCacheConfig()
    return getOrSetCache(CacheKeys.catalogDetail(productId), catalogTtlSeconds, async () => {
        const product = await findProductById(prisma, productId)
        if (!product) return undefined
        return (await attachStock(prisma, [product]))[0]
    })
}

export async function uploadAdminProductImage(buffer) {
    const ext = detectImageExtension(buffer)
    if (!ext) {
        throw validationError([
            {
                field: 'image',
                reason: 'Tệp tải lên phải là ảnh PNG, JPG, WEBP hoặc GIF hợp lệ (tối đa 3MB).',
            },
        ])
    }

    await mkdir(PRODUCT_UPLOADS_DIR, { recursive: true })
    const fileName = `${crypto.randomUUID()}.${ext}`
    await writeFile(path.join(PRODUCT_UPLOADS_DIR, fileName), buffer)
    return { imageUrl: `/uploads/products/${fileName}` }
}

export async function createAdminProduct(body, actor) {
    validateProductPayload(body, true)
    const data = await runInTransaction(async (tx) => {
        const created = await createProduct(tx, body)
        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.PRODUCT_CREATE,
            targetType: AuditTargetType.PRODUCT,
            targetId: created.id,
            summary: `Thêm sản phẩm #${created.id}: ${created.name}`,
            metadata: { sku: created.sku, category: created.category, price: created.price },
        })
        return created
    })
    await invalidateProductCache({ productIds: [data.id] })
    return data
}

export async function updateAdminProduct(rawId, body, actor) {
    validateProductPayload(body, false)
    const id = parsePositiveIntId(rawId, 'productId')
    const updatedFields = Object.keys(body)
    const data = await runInTransaction(async (tx) => {
        await assertProductExists(tx, id)
        const updated = await updateProduct(tx, id, body)
        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.PRODUCT_UPDATE,
            targetType: AuditTargetType.PRODUCT,
            targetId: updated.id,
            summary: `Cập nhật sản phẩm #${updated.id}: ${updated.name}`,
            metadata: { updatedFields, category: updated.category, price: updated.price },
        })
        return updated
    })
    await invalidateProductCache({ productIds: [id] })
    return data
}

export async function discontinueAdminProduct(rawId, body, actor) {
    validateBody(body, [])
    const id = parsePositiveIntId(rawId, 'productId')
    const data = await runInTransaction(async (tx) => {
        await assertProductExists(tx, id)
        const updated = await discontinueProduct(tx, id)
        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.PRODUCT_DISCONTINUE,
            targetType: AuditTargetType.PRODUCT,
            targetId: updated.id,
            summary: `Ngừng kinh doanh sản phẩm #${updated.id}: ${updated.name}`,
            metadata: { isActive: false },
        })
        return updated
    })
    await invalidateProductCache({ productIds: [id] })
    return data
}

export async function activateAdminProduct(rawId, body, actor) {
    validateBody(body, [])
    const id = parsePositiveIntId(rawId, 'productId')
    const data = await runInTransaction(async (tx) => {
        await assertProductExists(tx, id)
        const updated = await activateProduct(tx, id)
        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.PRODUCT_ACTIVATE,
            targetType: AuditTargetType.PRODUCT,
            targetId: updated.id,
            summary: `Mở bán lại sản phẩm #${updated.id}: ${updated.name}`,
            metadata: { isActive: true },
        })
        return updated
    })
    await invalidateProductCache({ productIds: [id] })
    return (await attachStock(prisma, [data]))[0]
}

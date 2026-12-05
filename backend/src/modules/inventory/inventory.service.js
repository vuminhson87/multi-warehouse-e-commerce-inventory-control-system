import prisma from '../../db/prisma.js'
import {
    CacheKeys,
    getOrSetCache,
    invalidateInventoryCache,
    loadCacheConfig,
} from '../../db/redis.js'
import { runInTransaction } from '../../db/transaction.js'
import { AppError, ErrorCodes, validationError } from '../../shared/errors.js'
import { paging, validateBody } from '../../shared/request.validator.js'
import { parsePositiveIntId } from '../order/order.validator.js'
import { listManagementProducts } from '../product/product.service.js'
import {
    MovementType,
    adjustInventory,
    getInventorySummary,
    listInventory,
    listInventoryMovements,
    listOpenAlerts,
    restockInventory,
    setLowStockThreshold,
    syncAllLowStockAlerts,
} from './inventory.repository.js'

function assertAssignedManagerWarehouse(user) {
    const assigned = user.assignedWarehouseId
    if (user.role === 'WAREHOUSE_MANAGER' && !assigned) {
        throw new AppError(ErrorCodes.FORBIDDEN, 'Tài khoản chưa được phân công kho.')
    }
    return assigned
}

// BR-08: Quản lý kho được xem tồn kho tất cả các kho và tổng hợp toàn hệ thống.
function readAllWarehousesScope(user, rawWarehouseId) {
    assertAssignedManagerWarehouse(user)
    return rawWarehouseId === undefined ? undefined : parsePositiveIntId(rawWarehouseId, 'warehouseId')
}

// BR-09/BR-10: Khóa chặt phạm vi thao tác (cảnh báo, biến động, nhập hàng, ngưỡng, kiểm kê) theo kho phụ trách.
function assignedWarehouseScope(user, rawWarehouseId) {
    const assigned = assertAssignedManagerWarehouse(user)

    const warehouseId =
        rawWarehouseId === undefined
            ? user.role === 'ADMIN'
                ? undefined
                : assigned
            : parsePositiveIntId(rawWarehouseId, 'warehouseId')

    if (user.role === 'WAREHOUSE_MANAGER' && warehouseId !== assigned) {
        throw new AppError(ErrorCodes.FORBIDDEN, 'Chỉ được thao tác kho được phân công.')
    }

    return warehouseId
}

function parseMovementQuery(query = {}) {
    const allowed = ['page', 'limit', 'warehouseId', 'productId', 'type', 'search']
    const unknown = Object.keys(query).filter((key) => !allowed.includes(key))
    if (unknown.length > 0) {
        throw validationError(unknown.map((field) => ({ field, reason: 'Tham số không được phép.' })))
    }

    const page = query.page === undefined ? 1 : parsePositiveIntId(query.page, 'page')
    const limit = query.limit === undefined ? 20 : parsePositiveIntId(query.limit, 'limit')
    if (limit > 100) {
        throw validationError([{ field: 'limit', reason: 'Tối đa 100.' }])
    }

    const productId =
        query.productId === undefined ? undefined : parsePositiveIntId(query.productId, 'productId')

    let type
    if (query.type !== undefined && query.type !== '') {
        if (!Object.values(MovementType).includes(query.type)) {
            throw validationError([{ field: 'type', reason: 'Loại biến động tồn kho không hợp lệ.' }])
        }
        type = query.type
    }

    let search
    if (query.search !== undefined) {
        if (typeof query.search !== 'string' || query.search.length > 200) {
            throw validationError([{ field: 'search', reason: 'Chuỗi tìm kiếm tối đa 200 ký tự.' }])
        }
        search = query.search.trim() || undefined
    }

    return { page, limit, productId, type, search }
}

export async function listInventoryProducts(user, query) {
    const warehouseId = assignedWarehouseScope(user, query.warehouseId)
    return listManagementProducts(query, warehouseId)
}

export async function listAccessibleWarehouses(user, query) {
    const warehouseId = readAllWarehousesScope(user, query.warehouseId)
    return prisma.warehouse.findMany({
        where: { id: warehouseId },
        select: { id: true, name: true, code: true },
        orderBy: { id: 'asc' },
    })
}

export async function getInventorySummaryForScope(user, query) {
    const warehouseId = readAllWarehousesScope(user, query.warehouseId)
    const productId =
        query.productId === undefined ? undefined : parsePositiveIntId(query.productId, 'productId')
    const { inventoryTtlSeconds } = loadCacheConfig()
    return getOrSetCache(
        CacheKeys.inventorySummary({ warehouseId, productId }),
        inventoryTtlSeconds,
        () => getInventorySummary(prisma, { warehouseId, productId })
    )
}

export async function listScopedAlerts(user, query) {
    const warehouseId = assignedWarehouseScope(user, query.warehouseId)
    await syncAllLowStockAlerts(prisma, { warehouseId })
    return listOpenAlerts(prisma, { warehouseId })
}

export async function listScopedMovements(user, query) {
    const warehouseId = assignedWarehouseScope(user, query.warehouseId)
    const filters = parseMovementQuery(query)
    return listInventoryMovements(prisma, { ...filters, warehouseId })
}

export async function listScopedInventory(user, query) {
    const warehouseId = readAllWarehousesScope(user, query.warehouseId)
    const productId =
        query.productId === undefined ? undefined : parsePositiveIntId(query.productId, 'productId')
    return listInventory(prisma, { ...paging(query), warehouseId, productId })
}

export async function restockScopedWarehouse(user, rawWarehouseId, body) {
    const warehouseId = assignedWarehouseScope(user, rawWarehouseId)
    validateBody(body, ['productId', 'quantity'])
    const productId = parsePositiveIntId(body.productId, 'productId')
    const data = await runInTransaction((tx) =>
        restockInventory(tx, {
            warehouseId,
            productId,
            quantity: body.quantity,
            actorUserId: user.id,
        })
    )
    await invalidateInventoryCache({ warehouseIds: [warehouseId], productIds: [productId] })
    return data
}

export async function updateScopedThreshold(user, rawWarehouseId, body) {
    const warehouseId = assignedWarehouseScope(user, rawWarehouseId)
    validateBody(body, ['productId', 'threshold'])
    const productId = parsePositiveIntId(body.productId, 'productId')
    const data = await runInTransaction((tx) =>
        setLowStockThreshold(tx, {
            warehouseId,
            productId,
            threshold: body.threshold,
        })
    )
    await invalidateInventoryCache({ warehouseIds: [warehouseId], productIds: [productId] })
    return data
}

export async function adjustScopedWarehouseStock(user, rawWarehouseId, body) {
    const warehouseId = assignedWarehouseScope(user, rawWarehouseId)
    validateBody(body, ['productId', 'onHand', 'note'])
    const productId = parsePositiveIntId(body.productId, 'productId')
    const data = await runInTransaction((tx) =>
        adjustInventory(tx, {
            warehouseId,
            productId,
            newOnHand: body.onHand,
            actorUserId: user.id,
            note: body.note,
        })
    )
    await invalidateInventoryCache({ warehouseIds: [warehouseId], productIds: [productId] })
    return data
}

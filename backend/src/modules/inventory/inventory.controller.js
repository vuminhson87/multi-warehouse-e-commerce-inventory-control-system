import {
    adjustScopedWarehouseStock,
    getInventorySummaryForScope,
    listAccessibleWarehouses,
    listInventoryProducts,
    listScopedAlerts,
    listScopedInventory,
    listScopedMovements,
    restockScopedWarehouse,
    updateScopedThreshold,
} from './inventory.service.js'

export async function getInventoryProducts(req, res, next) {
    try {
        const data = await listInventoryProducts(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getWarehouses(req, res, next) {
    try {
        const data = await listAccessibleWarehouses(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getSummary(req, res, next) {
    try {
        const data = await getInventorySummaryForScope(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getAlerts(req, res, next) {
    try {
        const data = await listScopedAlerts(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getMovements(req, res, next) {
    try {
        const data = await listScopedMovements(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getInventoryList(req, res, next) {
    try {
        const data = await listScopedInventory(req.user, req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function restockWarehouse(req, res, next) {
    try {
        const data = await restockScopedWarehouse(req.user, req.params.warehouseId, req.body)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function updateThreshold(req, res, next) {
    try {
        const data = await updateScopedThreshold(req.user, req.params.warehouseId, req.body)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function adjustWarehouseStock(req, res, next) {
    try {
        const data = await adjustScopedWarehouseStock(req.user, req.params.warehouseId, req.body)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

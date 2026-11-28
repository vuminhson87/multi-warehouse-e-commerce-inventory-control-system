import {
    assignWarehouseToManager,
    listWarehouseManagerAssignments,
} from './admin-users.service.js'

export async function getWarehouseManagerAssignments(req, res, next) {
    try {
        const data = await listWarehouseManagerAssignments()
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function assignWarehouse(req, res, next) {
    try {
        const data = await assignWarehouseToManager(req.params.userId, req.body, {
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

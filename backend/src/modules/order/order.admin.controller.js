import { AppError, ErrorCodes } from '../../shared/errors.js'
import { transitionAdminOrderToProcessing } from './order.admin.service.js'
import { addAdminOrderTrackingEvent } from './order.tracking.service.js'
import { listAdminOrders } from './order.query.service.js'
import { validateAdminOrderStatusBody } from './order.validator.js'

function resolveOrderWarehouseScope(user) {
    if (user.role === 'ADMIN') return undefined
    if (!user.assignedWarehouseId) {
        throw new AppError(ErrorCodes.FORBIDDEN, 'Tài khoản chưa được phân công kho.')
    }
    return user.assignedWarehouseId
}

export async function getAdminOrders(req, res, next) {
    try {
        const warehouseId = resolveOrderWarehouseScope(req.user)
        const data = await listAdminOrders(req.query, { warehouseId })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function updateAdminOrderStatus(req, res, next) {
    try {
        const warehouseId = resolveOrderWarehouseScope(req.user)
        validateAdminOrderStatusBody(req.body)
        const data = await transitionAdminOrderToProcessing(req.params.orderId, {
            warehouseId,
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function createAdminOrderTracking(req, res, next) {
    try {
        const warehouseId = resolveOrderWarehouseScope(req.user)
        const data = await addAdminOrderTrackingEvent(req.params.orderId, req.body, {
            warehouseId,
            actor: req.user,
        })
        return res.status(201).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

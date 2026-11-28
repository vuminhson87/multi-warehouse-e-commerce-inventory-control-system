import { runInTransaction } from '../../db/transaction.js'
import { AppError, ErrorCodes } from '../../shared/errors.js'
import { AuditAction, AuditTargetType, writeAdminAuditLog } from '../audit/audit.repository.js'
import {
    canAdminTransition,
    DELIVERY_STAGE_DEFAULT_NOTES,
    DeliveryStage,
    OrderStatus,
} from './order.constants.js'
import { parsePositiveIntId } from './order.validator.js'
import {
    createOrderTrackingEvent,
    findOrderByIdOrThrow,
    lockOrderById,
    updateOrderById,
} from './order.repository.js'

export async function transitionAdminOrderToProcessing(rawOrderId, { warehouseId, actor } = {}) {
    const orderId = parsePositiveIntId(rawOrderId, 'orderId')

    return runInTransaction(async tx => {
        const lockedOrders = await lockOrderById(tx, orderId)

        if (lockedOrders.length === 0) {
            throw new AppError(ErrorCodes.ORDER_NOT_FOUND, 'Không tìm thấy đơn hàng.')
        }

        const order = await findOrderByIdOrThrow(tx, orderId, {
            select: {
                id: true,
                status: true,
                version: true,
                updatedAt: true,
                fulfillmentWarehouseId: true,
            },
        })

        if (
            warehouseId !== undefined &&
            warehouseId !== null &&
            order.fulfillmentWarehouseId !== warehouseId
        ) {
            throw new AppError(
                ErrorCodes.FORBIDDEN,
                'Chỉ được xử lý đơn hàng thuộc kho được phân công.'
            )
        }

        // Repeating a successful request returns current state without another version update.
        if (order.status === OrderStatus.PROCESSING) {
            return {
                orderId: order.id,
                status: order.status,
                version: order.version,
                updatedAt: order.updatedAt.toISOString(),
            }
        }

        if (!canAdminTransition(order.status, OrderStatus.PROCESSING)) {
            throw new AppError(
                ErrorCodes.INVALID_ORDER_STATE,
                'Chỉ đơn đã thanh toán mới được chuyển sang đang xử lý.'
            )
        }

        const updated = await updateOrderById(
            tx,
            orderId,
            {
                status: OrderStatus.PROCESSING,
                version: { increment: 1 },
            },
            { id: true, status: true, version: true, updatedAt: true }
        )

        if (tx.orderTrackingEvent?.create) {
            await createOrderTrackingEvent(tx, {
                orderId: updated.id,
                stage: DeliveryStage.PROCESSING_STARTED,
                note: DELIVERY_STAGE_DEFAULT_NOTES[DeliveryStage.PROCESSING_STARTED],
                actorUserId: actor?.id ?? null,
            })
        }

        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.ORDER_START_PROCESSING,
            targetType: AuditTargetType.ORDER,
            targetId: updated.id,
            warehouseId: order.fulfillmentWarehouseId,
            summary: `Bắt đầu xử lý đơn hàng #${updated.id}`,
            metadata: {
                fromStatus: OrderStatus.PAID,
                toStatus: OrderStatus.PROCESSING,
                version: updated.version,
            },
        })

        return {
            orderId: updated.id,
            status: updated.status,
            version: updated.version,
            updatedAt: updated.updatedAt.toISOString(),
        }
    })
}

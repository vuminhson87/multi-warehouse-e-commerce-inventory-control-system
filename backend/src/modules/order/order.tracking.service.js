import { runInTransaction } from '../../db/transaction.js'
import { AppError, ErrorCodes } from '../../shared/errors.js'
import { AuditAction, AuditTargetType, writeAdminAuditLog } from '../audit/audit.repository.js'
import {
    DELIVERY_STAGE_RANK,
    DeliveryStage,
    getAllowedNextDeliveryStages,
    OrderStatus,
} from './order.constants.js'
import { parsePositiveIntId, validateAdminTrackingBody } from './order.validator.js'
import {
    createOrderTrackingEvent,
    findOrderByIdOrThrow,
    lockOrderById,
} from './order.repository.js'

export async function addAdminOrderTrackingEvent(
    rawOrderId,
    body,
    { warehouseId, actor } = {}
) {
    const orderId = parsePositiveIntId(rawOrderId, 'orderId')
    const input = validateAdminTrackingBody(body)

    return runInTransaction(async (tx) => {
        const lockedOrders = await lockOrderById(tx, orderId)

        if (lockedOrders.length === 0) {
            throw new AppError(ErrorCodes.ORDER_NOT_FOUND, 'Không tìm thấy đơn hàng.')
        }

        const order = await findOrderByIdOrThrow(tx, orderId, {
            select: {
                id: true,
                status: true,
                fulfillmentWarehouseId: true,
                trackingEvents: {
                    select: {
                        id: true,
                        stage: true,
                        note: true,
                        location: true,
                        trackingCode: true,
                    },
                    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
                },
            },
        })

        if (
            warehouseId !== undefined &&
            warehouseId !== null &&
            order.fulfillmentWarehouseId !== warehouseId
        ) {
            throw new AppError(
                ErrorCodes.FORBIDDEN,
                'Chỉ được cập nhật tiến độ cho đơn hàng thuộc kho được phân công.'
            )
        }

        if (order.status !== OrderStatus.PROCESSING) {
            throw new AppError(
                ErrorCodes.INVALID_ORDER_STATE,
                'Chỉ có thể cập nhật tiến độ giao hàng khi đơn đang được xử lý.'
            )
        }

        const existingEvents = order.trackingEvents ?? []
        const existingStages = existingEvents.map((event) => event.stage)
        const allowedNextStages = getAllowedNextDeliveryStages(existingStages)

        if (allowedNextStages.length === 0) {
            throw new AppError(
                ErrorCodes.INVALID_ORDER_STATE,
                'Đơn hàng đã đạt mốc vận chuyển cuối cùng và đang chờ khách hàng xác nhận đã nhận hàng.'
            )
        }

        if (!allowedNextStages.includes(input.stage)) {
            const maxRank = existingStages.reduce(
                (max, stage) => Math.max(max, DELIVERY_STAGE_RANK[stage] ?? 0),
                0
            )
            const nextRank = DELIVERY_STAGE_RANK[input.stage] ?? 0
            const message =
                nextRank <= maxRank
                    ? 'Mốc vận chuyển này đã hoàn tất trước đó và không thể cập nhật lặp lại hoặc quay lùi.'
                    : 'Vui lòng cập nhật tiến độ theo đúng thứ tự các mốc vận chuyển, không được bỏ qua bước trung gian.'
            throw new AppError(ErrorCodes.INVALID_ORDER_STATE, message)
        }

        if (input.stage === DeliveryStage.IN_TRANSIT) {
            const lastTransit = [...existingEvents]
                .reverse()
                .find((event) => event.stage === DeliveryStage.IN_TRANSIT)
            if (lastTransit) {
                const normalize = (value) => (value ?? '').trim().toLowerCase()
                if (
                    normalize(input.location) === normalize(lastTransit.location) &&
                    normalize(input.note) === normalize(lastTransit.note)
                ) {
                    throw new AppError(
                        ErrorCodes.INVALID_ORDER_STATE,
                        'Chặng trung chuyển mới phải có địa điểm hoặc ghi chú khác với chặng liền trước.'
                    )
                }
            }
        }

        const existingTrackingCode =
            [...existingEvents].reverse().find((event) => event.trackingCode)?.trackingCode ?? null
        let trackingCode = input.trackingCode
        if (!trackingCode && input.stage === DeliveryStage.HANDED_TO_CARRIER) {
            trackingCode =
                existingTrackingCode ??
                `MW-${new Date().getFullYear()}-${String(order.id).padStart(6, '0')}`
        }

        const created = await createOrderTrackingEvent(tx, {
            orderId: order.id,
            stage: input.stage,
            note: input.note,
            location: input.location,
            trackingCode,
            actorUserId: actor?.id ?? null,
        })

        await writeAdminAuditLog(tx, {
            actor,
            action: AuditAction.ORDER_ADD_TRACKING_EVENT,
            targetType: AuditTargetType.ORDER,
            targetId: order.id,
            warehouseId: order.fulfillmentWarehouseId,
            summary: `Cập nhật tiến độ đơn #${order.id} (${input.stage}): ${input.note}`,
            metadata: {
                stage: input.stage,
                location: input.location,
                trackingCode,
            },
        })

        return {
            id: created.id,
            orderId: created.orderId,
            stage: created.stage,
            note: created.note,
            location: created.location ?? null,
            trackingCode: created.trackingCode ?? null,
            actorUsername: actor?.username ?? null,
            createdAt: created.createdAt.toISOString(),
        }
    })
}

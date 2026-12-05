// Hằng số trạng thái đơn hàng & giao vận phía frontend (khớp backend order.constants.js).

export const OrderStatus = Object.freeze({
    PENDING_PAYMENT: 'PendingPayment',
    PAID: 'Paid',
    PROCESSING: 'Processing',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
})

export const PaymentResult = Object.freeze({
    SUCCESS: 'SUCCESS',
    FAILED: 'FAILED',
    INCOMPLETE: 'INCOMPLETE',
})

export const CUSTOMER_CANCELLABLE_STATUSES = Object.freeze([
    OrderStatus.PENDING_PAYMENT,
    OrderStatus.PAID,
])

export const RESERVATION_TTL_MINUTES = 15

export const ALLOW_CHANGE_WAREHOUSE_ON_RETRY = true

export const ORDER_STATUS_LABELS = Object.freeze({
    [OrderStatus.PENDING_PAYMENT]: 'Chờ thanh toán',
    [OrderStatus.PAID]: 'Đã thanh toán',
    [OrderStatus.PROCESSING]: 'Đang xử lý',
    [OrderStatus.COMPLETED]: 'Hoàn tất',
    [OrderStatus.CANCELLED]: 'Đã hủy',
})

export const PAYMENT_RESULT_LABELS = Object.freeze({
    [PaymentResult.SUCCESS]: 'Thành công',
    [PaymentResult.FAILED]: 'Thất bại',
    [PaymentResult.INCOMPLETE]: 'Không hoàn tất',
    PENDING: 'Đang xử lý/đối soát',
})

export function getOrderStatusLabel(status) {
    return ORDER_STATUS_LABELS[status] ?? status
}

export function isCustomerCancellable(status) {
    return CUSTOMER_CANCELLABLE_STATUSES.includes(status)
}

export function formatCurrency(value) {
    return `${Number(value || 0).toLocaleString('vi-VN')} VNĐ`
}

export function formatDateTime(isoString) {
    if (!isoString) {
        return '—'
    }

    const date = new Date(isoString)
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('vi-VN')
}

export const DeliveryStage = Object.freeze({
    PROCESSING_STARTED: 'PROCESSING_STARTED',
    PACKED: 'PACKED',
    HANDED_TO_CARRIER: 'HANDED_TO_CARRIER',
    IN_TRANSIT: 'IN_TRANSIT',
    OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
    DELIVERED: 'DELIVERED',
})

export const ADMIN_TRACKABLE_STAGES = Object.freeze([
    DeliveryStage.PACKED,
    DeliveryStage.HANDED_TO_CARRIER,
    DeliveryStage.IN_TRANSIT,
    DeliveryStage.OUT_FOR_DELIVERY,
])

export const DELIVERY_STAGE_RANK = Object.freeze({
    [DeliveryStage.PROCESSING_STARTED]: 1,
    [DeliveryStage.PACKED]: 2,
    [DeliveryStage.HANDED_TO_CARRIER]: 3,
    [DeliveryStage.IN_TRANSIT]: 4,
    [DeliveryStage.OUT_FOR_DELIVERY]: 5,
    [DeliveryStage.DELIVERED]: 6,
})

export const DELIVERY_STAGE_LABELS = Object.freeze({
    [DeliveryStage.PROCESSING_STARTED]: 'Kho đã tiếp nhận xử lý',
    [DeliveryStage.PACKED]: 'Đã đóng gói xong',
    [DeliveryStage.HANDED_TO_CARRIER]: 'Đã bàn giao vận chuyển',
    [DeliveryStage.IN_TRANSIT]: 'Đang trung chuyển',
    [DeliveryStage.OUT_FOR_DELIVERY]: 'Đang giao đến bạn',
    [DeliveryStage.DELIVERED]: 'Đã giao hàng thành công',
})

export const REPEATABLE_ADMIN_STAGES = Object.freeze([DeliveryStage.IN_TRANSIT])

export function getAllowedNextDeliveryStages(existingStages = []) {
    const maxRank = existingStages.reduce(
        (max, stage) => Math.max(max, DELIVERY_STAGE_RANK[stage] ?? 0),
        0
    )
    const effectiveRank = Math.max(
        maxRank,
        DELIVERY_STAGE_RANK[DeliveryStage.PROCESSING_STARTED]
    )

    if (effectiveRank >= DELIVERY_STAGE_RANK[DeliveryStage.OUT_FOR_DELIVERY]) {
        return []
    }

    const allowed = []
    if (
        effectiveRank === DELIVERY_STAGE_RANK[DeliveryStage.IN_TRANSIT] &&
        REPEATABLE_ADMIN_STAGES.includes(DeliveryStage.IN_TRANSIT)
    ) {
        allowed.push(DeliveryStage.IN_TRANSIT)
    }

    const nextSequential = ADMIN_TRACKABLE_STAGES.find(
        (stage) => DELIVERY_STAGE_RANK[stage] === effectiveRank + 1
    )
    if (nextSequential) {
        allowed.push(nextSequential)
    }

    return allowed
}

export function getDeliveryStageLabel(stage) {
    return DELIVERY_STAGE_LABELS[stage] ?? stage
}

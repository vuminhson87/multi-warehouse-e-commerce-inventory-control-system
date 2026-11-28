import { PaymentAttemptStatus } from '../order/order.constants.js'

export async function countActiveOrderReservations(tx, orderId) {
    return tx.stockReservation.count({
        where: { orderId, status: 'ACTIVE' },
    })
}

export async function createPendingPaymentAttempt(tx, { orderId, amount }) {
    return tx.paymentAttempt.create({
        data: {
            orderId,
            status: PaymentAttemptStatus.PENDING,
            amount,
        },
    })
}

export async function findPaymentAttemptByIdOrThrow(tx, attemptId) {
    return tx.paymentAttempt.findUniqueOrThrow({
        where: { id: attemptId },
    })
}

export async function completePaymentAttempt(tx, attemptId, { status, gatewayRef, failureReason }) {
    return tx.paymentAttempt.update({
        where: { id: attemptId },
        data: {
            status,
            gatewayRef,
            failureReason,
            completedAt: new Date(),
        },
    })
}

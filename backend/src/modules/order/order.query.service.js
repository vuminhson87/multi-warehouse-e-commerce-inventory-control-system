import prisma from '../../db/prisma.js'
import businessConfig from '../../config/business.js'
import { AppError, ErrorCodes, validationError } from '../../shared/errors.js'
import { parsePositiveIntId, validateListQuery } from './order.validator.js'
import { OrderStatus, PaymentAttemptStatus } from './order.constants.js'
import { buildOrderPaymentQr } from '../payment/payment-qr.js'
import { findOrderForCustomer, listOrdersWithTotal } from './order.repository.js'

function formatOrder(order, { detail = false } = {}) {
  const now = Date.now()
  const activeReservations = order.reservations.filter(
    r => r.status === 'ACTIVE' && new Date(r.expiresAt).getTime() > now
  )
  const pendingPayment = order.payments.some(
    p => p.status === PaymentAttemptStatus.PENDING
  )
  const isPending = order.status === OrderStatus.PENDING_PAYMENT
  const cancellable = [OrderStatus.PENDING_PAYMENT, OrderStatus.PAID]
    .includes(order.status) && !pendingPayment

  const paymentHistory = order.payments.map(p => ({
    id: p.id,
    status: p.status,
    amount: p.amount.toFixed(2),
    gatewayRef: p.gatewayRef,
    failureReason: p.failureReason,
    createdAt: p.createdAt.toISOString(),
    completedAt: p.completedAt?.toISOString() ?? null,
  }))

  const result = {
    orderId: order.id,
    status: order.status,
    voucherCode: order.voucherCode ?? null,
    discountAmount: order.discountAmount ? order.discountAmount.toFixed(2) : '0.00',
    totalAmount: order.totalAmount.toFixed(2),
    shippingAddress:
      order.shippingFullName || order.shippingAddressLine
        ? {
            fullName: order.shippingFullName ?? null,
            phone: order.shippingPhone ?? null,
            province: order.shippingProvince ?? null,
            addressLine: order.shippingAddressLine ?? null,
            note: order.shippingNote ?? null,
          }
        : null,
    currency: 'VND',
    warehouseId: order.fulfillmentWarehouseId,
    fulfillmentWarehouseName: order.fulfillmentWarehouse.name,
    customerUsername: order.customer.username,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
    items: order.items.map(i => ({
      productId: i.productId,
      productName: i.productNameSnapshot,
      imageUrl: i.product?.imageUrl ?? null,
      unitPrice: i.unitPriceSnapshot.toFixed(2),
      quantity: i.quantity,
      lineTotal: i.lineTotal.toFixed(2),
    })),
    hasActiveReservation: activeReservations.length > 0,
    reservationExpiresAt: activeReservations.length
      ? new Date(Math.min(...activeReservations.map(r => r.expiresAt.getTime()))).toISOString()
      : null,
    paymentInProgress: pendingPayment,
    canPay: isPending && !pendingPayment,
    canCancel: cancellable,
    paymentQr: detail ? buildOrderPaymentQr(order) : null,
    paymentCount: order.payments.length,
    payments: detail
      ? paymentHistory.slice(0, businessConfig.maxPaymentsInOrderDetail)
      : paymentHistory,
    trackingEvents: (order.trackingEvents ?? []).map(event => ({
      id: event.id,
      stage: event.stage,
      note: event.note,
      location: event.location ?? null,
      trackingCode: event.trackingCode ?? null,
      actorUsername: event.actor?.username ?? null,
      createdAt: event.createdAt.toISOString(),
    })),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    paidAt: order.paidAt?.toISOString() ?? null,
    cancelledAt: order.cancelledAt?.toISOString() ?? null,
  }
  return result
}

export async function listCustomerOrders(customerId, query) {
  const { page, limit, status, search } = validateListQuery(query)
  const rawIdMatch = search ? /^#?(\d+)$/.exec(search) : null
  const parsedId = rawIdMatch ? Number(rawIdMatch[1]) : null
  const numericId =
    parsedId && Number.isSafeInteger(parsedId) && parsedId >= 1 && parsedId <= 2147483647
      ? parsedId
      : null

  const where = {
    customerId,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            ...(numericId ? [{ id: numericId }] : []),
            {
              items: {
                some: {
                  productNameSnapshot: { contains: search, mode: 'insensitive' },
                },
              },
            },
          ],
        }
      : {}),
  }
  const [orders, total] = await listOrdersWithTotal(prisma, { where, page, limit })
  return {
    orders: orders.map(order => formatOrder(order)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

export async function listAdminOrders(query = {}, { warehouseId } = {}) {
  const { page, limit, status } = validateListQuery(query)
  const orderStatus = status ?? OrderStatus.PAID

  if (![OrderStatus.PAID, OrderStatus.PROCESSING].includes(orderStatus)) {
    throw validationError([
      { field: 'status', reason: 'Admin chỉ được lọc đơn đã thanh toán hoặc đang xử lý.' },
    ])
  }

  const where = {
    status: orderStatus,
    ...(warehouseId !== undefined && warehouseId !== null
      ? { fulfillmentWarehouseId: warehouseId }
      : {}),
  }
  const [orders, total] = await listOrdersWithTotal(prisma, { where, page, limit })

  return {
    orders: orders.map(order => formatOrder(order)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

export async function getCustomerOrderDetail(customerId, rawOrderId) {
  const orderId = parsePositiveIntId(rawOrderId, 'orderId')
  const order = await findOrderForCustomer(prisma, orderId, customerId)
  if (!order) {
    throw new AppError(ErrorCodes.ORDER_NOT_FOUND, 'Không tìm thấy đơn hàng.')
  }
  return formatOrder(order, { detail: true })
}

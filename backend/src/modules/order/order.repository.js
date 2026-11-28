// Tầng truy xuất dữ liệu đơn hàng (giữ nguyên thứ tự khóa dòng FOR UPDATE theo chuẩn chống deadlock).

export const ORDER_DETAIL_INCLUDE = {
    fulfillmentWarehouse: { select: { id: true, name: true } },
    customer: { select: { username: true } },
    items: {
        orderBy: { productId: 'asc' },
        include: { product: { select: { imageUrl: true } } },
    },
    reservations: { orderBy: { createdAt: 'desc' } },
    payments: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] },
    trackingEvents: {
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        include: { actor: { select: { username: true, role: true } } },
    },
}

export async function lockOrderById(tx, orderId) {
    return tx.$queryRaw`
        SELECT id
        FROM orders
        WHERE id = ${orderId}
        FOR UPDATE
    `
}

export async function lockOrderForCustomer(tx, orderId, customerId) {
    return tx.$queryRaw`
        SELECT id
        FROM orders
        WHERE id = ${orderId}
          AND customer_id = ${customerId}
        FOR UPDATE
    `
}

export async function lockOrderSkipLocked(tx, orderId) {
    return tx.$queryRaw`
        SELECT id
        FROM orders
        WHERE id = ${orderId}
        FOR UPDATE SKIP LOCKED
    `
}

export async function findOrderById(client, orderId, options = {}) {
    return client.order.findUnique({
        where: { id: orderId },
        ...options,
    })
}

export async function findOrderByIdOrThrow(client, orderId, options = {}) {
    return client.order.findUniqueOrThrow({
        where: { id: orderId },
        ...options,
    })
}

export async function findOrderForCustomer(client, orderId, customerId, include = ORDER_DETAIL_INCLUDE) {
    return client.order.findFirst({
        where: { id: orderId, customerId },
        include,
    })
}

export async function listOrdersWithTotal(client, { where, page, limit }) {
    return client.$transaction([
        client.order.findMany({
            where,
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            skip: (page - 1) * limit,
            take: limit,
            include: ORDER_DETAIL_INCLUDE,
        }),
        client.order.count({ where }),
    ])
}

export async function createOrderWithItems(tx, data) {
    return tx.order.create({ data })
}

export async function updateOrderById(tx, orderId, data, select) {
    return tx.order.update({
        where: { id: orderId },
        data,
        ...(select ? { select } : {}),
    })
}

export async function createOrderTrackingEvent(tx, data) {
    return tx.orderTrackingEvent.create({ data })
}

export async function findActiveProductsByIds(tx, productIds) {
    return tx.product.findMany({
        where: {
            id: { in: productIds },
            isActive: true,
        },
    })
}

export async function lockVoucherByCode(tx, code) {
    const rows = await tx.$queryRaw`
        SELECT
            id,
            code,
            user_id AS "userId",
            discount_percent AS "discountPercent",
            expires_at AS "expiresAt",
            used_at AS "usedAt"
        FROM vouchers
        WHERE code = ${code}
        FOR UPDATE
    `
    return rows?.[0] ?? null
}

export async function markVoucherUsed(tx, voucherId, orderId) {
    return tx.voucher.update({
        where: { id: voucherId },
        data: {
            usedAt: new Date(),
            usedOrderId: orderId,
        },
    })
}

export async function restoreVoucherForCancelledOrder(tx, orderId) {
    if (typeof tx.voucher?.findUnique !== 'function') return
    const linkedVoucher = await tx.voucher.findUnique({
        where: { usedOrderId: orderId },
    })
    if (linkedVoucher && new Date(linkedVoucher.expiresAt).getTime() > Date.now()) {
        await tx.voucher.update({
            where: { id: linkedVoucher.id },
            data: {
                usedAt: null,
                usedOrderId: null,
            },
        })
    }
}

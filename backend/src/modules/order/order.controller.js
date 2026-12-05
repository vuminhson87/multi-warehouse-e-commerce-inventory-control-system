import { createCheckoutOrder } from './order.service.js'
import { payOrder } from '../payment/payment.service.js'
import { cancelCustomerOrder } from './order.cancel.service.js'
import { confirmCustomerOrderReceived } from './order.confirm-receipt.service.js'
import { getCustomerOrderDetail, listCustomerOrders } from './order.query.service.js'

export async function createOrder(req, res, next) {
    try {
        const result = await createCheckoutOrder(req.user.id, req.body)
        return res.status(result.statusCode).json({
            success: true,
            data: result.data,
        })
    } catch (error) {
        return next(error)
    }
}

export async function listOrders(req, res, next) {
    try {
        const data = await listCustomerOrders(req.user.id, req.query)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function getOrderDetail(req, res, next) {
    try {
        const data = await getCustomerOrderDetail(req.user.id, req.params.orderId)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function payCustomerOrder(req, res, next) {
    try {
        const result = await payOrder(req.user.id, req.params.orderId, req.body)
        return res.status(result.statusCode).json(result.body)
    } catch (error) {
        return next(error)
    }
}

export async function cancelOrder(req, res, next) {
    try {
        const result = await cancelCustomerOrder(req.user.id, req.params.orderId, req.body)
        res.set('Cache-Control', 'no-store')
        return res.status(result.statusCode).json(result.body)
    } catch (error) {
        return next(error)
    }
}

export async function confirmOrderReceived(req, res, next) {
    try {
        const data = await confirmCustomerOrderReceived(req.user.id, req.params.orderId)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

import { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    cancelOrder,
    confirmOrderReceived,
    createOrder,
    getOrderDetail,
    listOrders,
    payCustomerOrder,
} from './order.controller.js'

const router = Router()

router.use(requireAuth)
router.use(requireRole('CUSTOMER'))
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.post('/', createOrder)
router.get('/', listOrders)
router.get('/:orderId', getOrderDetail)
router.post('/:orderId/payments', payCustomerOrder)
router.post('/:orderId/cancel', cancelOrder)
router.post('/:orderId/confirm-received', confirmOrderReceived)

export default router

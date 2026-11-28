import { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    createAdminOrderTracking,
    getAdminOrders,
    updateAdminOrderStatus,
} from './order.admin.controller.js'

const router = Router()

router.use(requireAuth, requireRole('ADMIN', 'WAREHOUSE_MANAGER'))
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.get('/', getAdminOrders)
router.patch('/:orderId/status', updateAdminOrderStatus)
router.post('/:orderId/tracking', createAdminOrderTracking)

export default router

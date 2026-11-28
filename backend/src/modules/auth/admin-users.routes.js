import { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    assignWarehouse,
    getWarehouseManagerAssignments,
} from './admin-users.controller.js'

const router = Router()

router.use(requireAuth, requireRole('ADMIN'))
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.get('/', getWarehouseManagerAssignments)
router.patch('/:userId/warehouse', assignWarehouse)

export default router

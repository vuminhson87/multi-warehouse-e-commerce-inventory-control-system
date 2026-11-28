import { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    createWarehouseManager,
    deleteUser,
    getUserDetail,
    listUsers,
    resetUserPassword,
    updateUser,
    updateUserStatus,
} from './admin-accounts.controller.js'

const router = Router()

router.use(requireAuth, requireRole('ADMIN'))
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.get('/', listUsers)
router.get('/:userId', getUserDetail)
router.post('/warehouse-managers', createWarehouseManager)
router.patch('/:userId', updateUser)
router.patch('/:userId/status', updateUserStatus)
router.post('/:userId/reset-password', resetUserPassword)
router.delete('/:userId', deleteUser)

export default router

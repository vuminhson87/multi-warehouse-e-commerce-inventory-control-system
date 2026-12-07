import { Router } from 'express'
import { requireAuth } from '../../middlewares/requireAuth.js'
import {
    changePassword,
    getMe,
    login,
    register,
    requestOtp,
    updateProfile,
    verifyOtp,
} from './auth.controller.js'

const router = Router()

if (process.env.NODE_ENV === 'test') {
    router.post('/register', register)
}
router.post('/register/request-otp', requestOtp)
router.post('/register/verify-otp', verifyOtp)
router.post('/login', login)
router.get('/me', requireAuth, getMe)
router.patch('/profile', requireAuth, updateProfile)
router.patch('/password', requireAuth, changePassword)

export default router

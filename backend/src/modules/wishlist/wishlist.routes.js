import { Router } from 'express'
import { requireAuth } from '../../middlewares/requireAuth.js'
import {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
} from './wishlist.controller.js'

const router = Router()

router.use(requireAuth)
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.get('/', getWishlist)
router.post('/:productId', addToWishlist)
router.delete('/:productId', removeFromWishlist)

export default router

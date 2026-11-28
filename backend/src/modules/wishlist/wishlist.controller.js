import {
    addProductToWishlist,
    getUserWishlist,
    removeProductFromWishlist,
} from './wishlist.service.js'

export async function getWishlist(req, res, next) {
    try {
        const data = await getUserWishlist(req.user.id)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function addToWishlist(req, res, next) {
    try {
        const data = await addProductToWishlist(req.user.id, req.params.productId)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function removeFromWishlist(req, res, next) {
    try {
        const data = await removeProductFromWishlist(req.user.id, req.params.productId)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

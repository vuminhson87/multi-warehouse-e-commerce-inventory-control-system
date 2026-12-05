import prisma from '../../db/prisma.js'
import { parsePositiveIntId } from '../order/order.validator.js'
import {
    addWishlistItem,
    listWishlistProductIds,
    removeWishlistItem,
} from './wishlist.repository.js'

export async function getUserWishlist(userId) {
    const productIds = await listWishlistProductIds(prisma, userId)
    return { productIds }
}

export async function addProductToWishlist(userId, rawProductId) {
    const productId = parsePositiveIntId(rawProductId, 'productId')
    const productIds = await addWishlistItem(prisma, { userId, productId })
    return { productIds }
}

export async function removeProductFromWishlist(userId, rawProductId) {
    const productId = parsePositiveIntId(rawProductId, 'productId')
    const productIds = await removeWishlistItem(prisma, { userId, productId })
    return { productIds }
}

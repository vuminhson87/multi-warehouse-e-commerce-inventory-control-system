import {
    activateAdminProduct,
    createAdminProduct,
    discontinueAdminProduct,
    getPublicCatalog,
    getPublicProductAvailability,
    getPublicProductDetail,
    listManagementProducts,
    updateAdminProduct,
    uploadAdminProductImage,
} from './product.service.js'

export async function getAvailability(req, res, next) {
    try {
        const data = await getPublicProductAvailability(req.query.productIds)
        res.set('Cache-Control', 'no-store').json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function listCatalog(req, res, next) {
    try {
        const data = await getPublicCatalog(req.query)
        res.set('Cache-Control', 'no-store').json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function getCatalogDetail(req, res, next) {
    try {
        const data = await getPublicProductDetail(req.params.id)
        if (!data) {
            return res.status(404).json({
                success: false,
                error: { code: 'PRODUCT_NOT_FOUND', message: 'Khong tim thay san pham.' },
            })
        }
        return res.set('Cache-Control', 'no-store').json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function listAdminProducts(req, res, next) {
    try {
        const data = await listManagementProducts(req.query)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function uploadImage(req, res, next) {
    try {
        const data = await uploadAdminProductImage(req.body)
        res.status(201).json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function createProductHandler(req, res, next) {
    try {
        const data = await createAdminProduct(req.body, req.user)
        res.status(201).json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function updateProductHandler(req, res, next) {
    try {
        const data = await updateAdminProduct(req.params.id, req.body, req.user)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function discontinueProductHandler(req, res, next) {
    try {
        const data = await discontinueAdminProduct(req.params.id, req.body, req.user)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

export async function activateProductHandler(req, res, next) {
    try {
        const data = await activateAdminProduct(req.params.id, req.body, req.user)
        res.json({ success: true, data })
    } catch (error) {
        next(error)
    }
}

import express, { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    activateProductHandler,
    createProductHandler,
    discontinueProductHandler,
    getAvailability,
    getCatalogDetail,
    listAdminProducts,
    listCatalog,
    updateProductHandler,
    uploadImage,
} from './product.controller.js'

export { normalizeProductImageUrl, UPLOADS_ROOT } from './product.service.js'

export const catalogRoutes = Router()
catalogRoutes.get('/availability', getAvailability)
catalogRoutes.get('/', listCatalog)
catalogRoutes.get('/:id', getCatalogDetail)

export const adminProductRoutes = Router()
adminProductRoutes.use(requireAuth, requireRole('ADMIN'))
adminProductRoutes.get('/', listAdminProducts)
adminProductRoutes.post(
    '/upload-image',
    express.raw({
        type: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        limit: '3mb',
    }),
    uploadImage
)
adminProductRoutes.post('/', createProductHandler)
adminProductRoutes.patch('/:id', updateProductHandler)
adminProductRoutes.post('/:id/discontinue', discontinueProductHandler)
adminProductRoutes.post('/:id/activate', activateProductHandler)

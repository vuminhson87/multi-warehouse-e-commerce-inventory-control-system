import { Router } from 'express'
import { requireAuth, requireRole } from '../../middlewares/requireAuth.js'
import {
    adjustWarehouseStock,
    getAlerts,
    getInventoryList,
    getInventoryProducts,
    getMovements,
    getSummary,
    getWarehouses,
    restockWarehouse,
    updateThreshold,
} from './inventory.controller.js'

const router = Router()
const requireWarehouseManager = requireRole('WAREHOUSE_MANAGER')

router.use(requireAuth, requireRole('ADMIN', 'WAREHOUSE_MANAGER'))
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
})

router.get('/products', getInventoryProducts)
router.get('/warehouses', getWarehouses)
router.get('/summary', getSummary)
router.get('/alerts', getAlerts)
router.get('/movements', getMovements)
router.get('/', getInventoryList)
router.post('/:warehouseId/restock', requireWarehouseManager, restockWarehouse)
router.patch('/:warehouseId/threshold', requireWarehouseManager, updateThreshold)
router.patch('/:warehouseId/adjust', requireWarehouseManager, adjustWarehouseStock)

export default router

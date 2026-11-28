import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const MODULES_DIR = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../src/modules'
)

const CORE_ROUTES = [
    'auth/auth.routes.js',
    'auth/admin-users.routes.js',
    'auth/admin-accounts.routes.js',
    'product/product.routes.js',
    'inventory/inventory.routes.js',
    'order/order.routes.js',
    'order/order.admin.routes.js',
    'audit/audit.routes.js',
    'wishlist/wishlist.routes.js',
]

const CORE_CONTROLLERS = [
    'auth/auth.controller.js',
    'auth/admin-users.controller.js',
    'auth/admin-accounts.controller.js',
    'product/product.controller.js',
    'inventory/inventory.controller.js',
    'order/order.controller.js',
    'order/order.admin.controller.js',
    'audit/audit.controller.js',
    'wishlist/wishlist.controller.js',
]

const ORDER_PAYMENT_SERVICES = [
    'order/order.service.js',
    'order/order.query.service.js',
    'order/order.cancel.service.js',
    'order/order.admin.service.js',
    'order/order.confirm-receipt.service.js',
    'order/order.tracking.service.js',
    'order/reservation-expiry.service.js',
    'payment/payment.service.js',
]

function readModule(relativePath) {
    return readFileSync(path.join(MODULES_DIR, relativePath), 'utf8')
}

describe('Controller-Service-Repository architecture boundaries (Plan A)', () => {
    it.each(CORE_ROUTES)('%s delegates to controller without accessing DB, cache, repositories, or other routes', (file) => {
        const source = readModule(file)
        expect(source).toMatch(/\.controller\.js/)
        expect(source).not.toMatch(/db\/prisma\.js/)
        expect(source).not.toMatch(/db\/transaction\.js/)
        expect(source).not.toMatch(/db\/redis\.js/)
        expect(source).not.toMatch(/\.repository\.js/)
        expect(source).not.toMatch(/from\s+['"][^'"]+\.routes\.js['"]/)
    })

    it.each(CORE_CONTROLLERS)('%s delegates to service without directly importing DB, cache, or repositories', (file) => {
        const source = readModule(file)
        expect(source).toMatch(/\.service\.js/)
        expect(source).not.toMatch(/db\/prisma\.js/)
        expect(source).not.toMatch(/db\/transaction\.js/)
        expect(source).not.toMatch(/db\/redis\.js/)
        expect(source).not.toMatch(/\.repository\.js/)
    })

    it.each(ORDER_PAYMENT_SERVICES)('%s delegates raw SQL/Prisma order & payment queries to repository', (file) => {
        const source = readModule(file)
        expect(source).toMatch(/\.repository\.js/)
        expect(source).not.toMatch(/\$queryRaw/)
    })
})

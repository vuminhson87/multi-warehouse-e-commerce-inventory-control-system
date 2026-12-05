import { parsePositiveIntId } from '../modules/order/order.validator.js'
import { validationError } from './errors.js'

export function paging(query) {
    if (
        Object.keys(query).some(
            (key) => !['page', 'limit', 'search', 'category', 'warehouseId', 'productId'].includes(key)
        )
    ) {
        throw validationError([{ field: 'query', reason: 'Tham so khong duoc phep.' }])
    }

    const page = query.page === undefined ? 1 : parsePositiveIntId(query.page, 'page')
    const limit = query.limit === undefined ? 100 : parsePositiveIntId(query.limit, 'limit')
    if (limit > 100) {
        throw validationError([{ field: 'limit', reason: 'Toi da 100.' }])
    }

    for (const field of ['search', 'category']) {
        if (query[field] !== undefined && (typeof query[field] !== 'string' || query[field].length > 200)) {
            throw validationError([{ field, reason: 'Chuoi toi da 200 ky tu.' }])
        }
    }

    return { page, limit, search: query.search, category: query.category }
}

export function validateBody(body, allowed) {
    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body) ||
        Object.keys(body).some((key) => !allowed.includes(key))
    ) {
        throw validationError([
            { field: 'body', reason: 'Du lieu khong hop le hoac co truong khong duoc phep.' },
        ])
    }
}

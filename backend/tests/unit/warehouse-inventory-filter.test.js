import { describe, expect, it } from 'vitest'
import { filterWarehouseInventory } from '../../../frontend/src/utils/stockThresholds.js'

const SAMPLE_ROWS = [
    { productId: 1, sku: 'SKU-0001', productName: 'Laptop Dell Inspiron 15', category: 'Laptop' },
    { productId: 2, sku: 'SKU-0002', productName: 'Logitech G304', category: 'Phụ kiện' },
    { productId: 3, sku: 'SKU-0003', productName: 'Keychron K2', category: 'Phụ kiện' },
    { productId: 4, sku: 'SKU-0004', productName: 'Bàn phím cơ Keychron Q1', category: 'Phụ kiện' },
    { productId: 5, sku: 'SKU-0005', productName: 'Tai nghe Sony WH-1000XM5', category: 'Âm thanh' },
]

describe('filterWarehouseInventory', () => {
    it('returns all items when no keyword or category is selected', () => {
        expect(filterWarehouseInventory(SAMPLE_ROWS)).toHaveLength(5)
        expect(filterWarehouseInventory(SAMPLE_ROWS, { keyword: '   ', category: 'ALL' })).toHaveLength(5)
    })

    it('filters by exact category', () => {
        const result = filterWarehouseInventory(SAMPLE_ROWS, { category: 'Phụ kiện' })
        expect(result.map((item) => item.productId)).toEqual([2, 3, 4])
    })

    it('matches Vietnamese accent-free queries and SKU codes', () => {
        expect(
            filterWarehouseInventory(SAMPLE_ROWS, { keyword: 'ban phim' }).map((item) => item.productId)
        ).toEqual([4])
        expect(
            filterWarehouseInventory(SAMPLE_ROWS, { keyword: 'SKU-0002' }).map((item) => item.productId)
        ).toEqual([2])
    })

    it('combines category and keyword filters accurately', () => {
        const result = filterWarehouseInventory(SAMPLE_ROWS, {
            keyword: 'keychron',
            category: 'Phụ kiện',
        })
        expect(result.map((item) => item.productId)).toEqual([3, 4])
        expect(
            filterWarehouseInventory(SAMPLE_ROWS, { keyword: 'keychron', category: 'Laptop' })
        ).toEqual([])
    })
})

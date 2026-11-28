import { useCallback, useEffect, useState } from 'react'
import { getOrdersApi } from '../services/orderApi.js'
import { adaptOrder } from '../services/orderAdapter.js'

const EMPTY_PAGINATION = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
}

export function useCustomerOrders(token, statusFilter = 'ALL', page = 1, search = '') {
  const [revision, setRevision] = useState(0)
  const normalizedSearch = String(search ?? '').trim()
  const requestKey = token
    ? `${token}:${statusFilter}:${page}:${normalizedSearch}:${revision}`
    : null

  const [state, setState] = useState({
    key: null,
    orders: [],
    pagination: EMPTY_PAGINATION,
    error: null,
  })

  const reload = useCallback(() => setRevision(n => n + 1), [])

  useEffect(() => {
    let cancelled = false
    if (!token || !requestKey) {
      return () => { cancelled = true }
    }

    getOrdersApi(token, { page, limit: 20, status: statusFilter, search: normalizedSearch })
      .then(data => {
        if (!cancelled) {
          setState({
            key: requestKey,
            orders: (data.orders ?? []).map(adaptOrder),
            pagination: data.pagination ?? EMPTY_PAGINATION,
            error: null,
          })
        }
      })
      .catch(err => {
        if (!cancelled) {
          setState({
            key: requestKey,
            orders: [],
            pagination: EMPTY_PAGINATION,
            error: err,
          })
        }
      })

    return () => { cancelled = true }
  }, [token, statusFilter, page, normalizedSearch, requestKey])

  if (!requestKey) {
    return {
      orders: [],
      pagination: EMPTY_PAGINATION,
      loading: false,
      error: null,
      reload,
    }
  }

  const loading = state.key !== requestKey
  return {
    orders: loading ? [] : state.orders,
    pagination: loading ? state.pagination : state.pagination,
    loading,
    error: loading ? null : state.error,
    reload,
  }
}

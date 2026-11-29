import { useCallback, useEffect, useState } from 'react'
import { getOrderDetailApi } from '../services/orderApi.js'
import { adaptOrder } from '../services/orderAdapter.js'

export function useCustomerOrder(token, orderId) {
  const [revision, setRevision] = useState(0)
  const baseKey = token && orderId ? `${token}:${orderId}` : null
  const requestKey = baseKey ? `${baseKey}:${revision}` : null

  const [state, setState] = useState({
    baseKey: null,
    key: null,
    order: null,
    error: null,
  })

  const reload = useCallback(() => setRevision(n => n + 1), [])

  const silentReload = useCallback(() => {
    if (!token || !orderId || !baseKey) return
    getOrderDetailApi(token, orderId)
      .then(data => {
        setState(current => ({
          ...current,
          baseKey,
          order: adaptOrder(data),
          error: null,
        }))
      })
      .catch(() => {})
  }, [token, orderId, baseKey])

  useEffect(() => {
    let cancelled = false
    if (!token || !orderId || !requestKey) {
      return () => { cancelled = true }
    }

    getOrderDetailApi(token, orderId)
      .then(data => {
        if (!cancelled) {
          setState({
            baseKey,
            key: requestKey,
            order: adaptOrder(data),
            error: null,
          })
        }
      })
      .catch(err => {
        if (!cancelled) {
          setState({
            baseKey,
            key: requestKey,
            order: null,
            error: err,
          })
        }
      })

    return () => { cancelled = true }
  }, [token, orderId, baseKey, requestKey])

  if (!requestKey) {
    return { order: null, loading: false, error: null, reload, silentReload }
  }

  const hasCurrentOrder = state.baseKey === baseKey && state.order !== null
  const loading = state.key !== requestKey && !hasCurrentOrder
  return {
    order: loading ? null : state.order,
    loading,
    error: loading ? null : state.error,
    reload,
    silentReload,
  }
}

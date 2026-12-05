import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import DeliveryTimeline from '../components/DeliveryTimeline'
import LucideIcon from '../components/LucideIcon'
import MgmtPicker from '../components/MgmtPicker'
import ProductPagination from '../components/ProductPagination'
import { useAuth } from '../context/AuthContext'
import {
    ADMIN_TRACKABLE_STAGES,
    DELIVERY_STAGE_RANK,
    DeliveryStage,
    OrderStatus,
    formatCurrency,
    formatDateTime,
    getAllowedNextDeliveryStages,
    getDeliveryStageLabel,
    getOrderStatusLabel,
} from '../constants/order'
import { loadWarehouses } from '../services/inventoryApi'
import { adaptOrder } from '../services/orderAdapter'
import {
    addAdminOrderTrackingApi,
    getAdminOrdersApi,
    transitionAdminOrderToProcessingApi,
} from '../services/orderApi'

const PAGE_SIZE = 20

function loadAdminOrders(token, page, status, signal) {
    return getAdminOrdersApi(token, { page, limit: PAGE_SIZE, status, signal })
        .then(data => ({ ...data, orders: data.orders.map(adaptOrder) }))
}

function AdminOrderProcessingPage() {
    const { currentUser, token, refreshCurrentUser } = useAuth()
    const location = useLocation()
    const [searchParams, setSearchParams] = useSearchParams()
    const requestedStatus = searchParams.get('status')
    const status = requestedStatus === OrderStatus.PROCESSING
        ? OrderStatus.PROCESSING
        : OrderStatus.PAID
    const parsedPage = Number(searchParams.get('page') ?? 1)
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
    const [result, setResult] = useState(null)
    const [assignedWarehouse, setAssignedWarehouse] = useState(null)
    const [pickingOrder, setPickingOrder] = useState(null)
    const [confirmingOrder, setConfirmingOrder] = useState(null)
    const [revision, setRevision] = useState(0)
    const [pendingOrderId, setPendingOrderId] = useState(null)
    const [feedback, setFeedback] = useState(null)
    const [trackingStage, setTrackingStage] = useState(DeliveryStage.PACKED)
    const [trackingNote, setTrackingNote] = useState('')
    const [trackingLocation, setTrackingLocation] = useState('')
    const [trackingCode, setTrackingCode] = useState('')
    const [trackingBusy, setTrackingBusy] = useState(false)
    const [trackingError, setTrackingError] = useState('')
    const submitting = useRef(false)
    const canManageOrders = ['ADMIN', 'WAREHOUSE_MANAGER'].includes(currentUser?.role)
    const isWarehouseManager = currentUser?.role === 'WAREHOUSE_MANAGER'
    const baseKey = `${token ?? ''}:${currentUser?.role ?? ''}:${currentUser?.assignedWarehouseId ?? ''}:${status}:${page}`
    const requestKey = `${baseKey}:${revision}`
    const currentResult = result?.baseKey === baseKey ? result : null
    const orders = currentResult?.data?.orders ?? []
    const pagination = currentResult?.data?.pagination

    useEffect(() => {
        if (!token || !canManageOrders) return undefined
        const controller = new AbortController()
        loadAdminOrders(token, page, status, controller.signal)
            .then(data => {
                if (!controller.signal.aborted) setResult({ baseKey, requestKey, data })
            })
            .catch(error => {
                if (!controller.signal.aborted) setResult({ baseKey, requestKey, error })
            })
        return () => controller.abort()
    }, [token, canManageOrders, page, status, baseKey, requestKey])

    useEffect(() => {
        if (!token || !canManageOrders) return undefined
        if (status !== OrderStatus.PROCESSING && status !== OrderStatus.COMPLETED) return undefined

        const timer = window.setInterval(() => {
            if (document.visibilityState !== 'visible') return
            loadAdminOrders(token, page, status)
                .then((data) => {
                    setResult((prev) =>
                        prev && prev.baseKey !== baseKey ? prev : { baseKey, requestKey, data }
                    )
                    setPickingOrder((current) => {
                        if (!current) return current
                        const refreshed = data.orders.find((item) => item.id === current.id)
                        if (refreshed) return refreshed
                        if (status === OrderStatus.PROCESSING && current.status === OrderStatus.PROCESSING) {
                            loadAdminOrders(token, 1, OrderStatus.COMPLETED)
                                .then((completedData) => {
                                    const completedOrder = completedData.orders.find(
                                        (item) => item.id === current.id
                                    )
                                    if (completedOrder) {
                                        setPickingOrder((latest) =>
                                            latest?.id === completedOrder.id ? completedOrder : latest
                                        )
                                    }
                                })
                                .catch(() => {})
                        }
                        return current
                    })
                })
                .catch(() => {})
        }, 5000)

        return () => window.clearInterval(timer)
    }, [token, canManageOrders, page, status, baseKey, requestKey])

    useEffect(() => {
        if (!token || !isWarehouseManager) return undefined
        const controller = new AbortController()
        loadWarehouses(token, controller.signal)
            .then(warehouses => {
                if (!controller.signal.aborted) {
                    const matched = warehouses.find(
                        warehouse => Number(warehouse.id) === Number(currentUser?.assignedWarehouseId)
                    ) ?? null
                    setAssignedWarehouse(matched)
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) setAssignedWarehouse(null)
            })
        return () => controller.abort()
    }, [token, isWarehouseManager, currentUser?.assignedWarehouseId])

    useEffect(() => {
        if (!pickingOrder && !confirmingOrder) return undefined
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKeyDown = (event) => {
            if (event.key !== 'Escape') return
            if (confirmingOrder) {
                if (pendingOrderId === null) setConfirmingOrder(null)
            } else if (pickingOrder) {
                setPickingOrder(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = previousOverflow
        }
    }, [pickingOrder, confirmingOrder, pendingOrderId])

    function changeStatus(nextStatus) {
        const params = new URLSearchParams(searchParams)
        params.set('status', nextStatus)
        params.delete('page')
        setSearchParams(params)
        setFeedback(null)
    }

    function getPageHref(nextPage) {
        const params = new URLSearchParams(searchParams)
        if (nextPage <= 1) params.delete('page')
        else params.set('page', String(nextPage))
        params.set('status', status)
        return `${location.pathname}?${params.toString()}`
    }

    function handleStartProcessing(order) {
        if (submitting.current || order.status !== OrderStatus.PAID) return
        setConfirmingOrder(order)
    }

    async function confirmStartProcessing() {
        const order = confirmingOrder
        if (!order || submitting.current || order.status !== OrderStatus.PAID) return

        submitting.current = true
        setPendingOrderId(order.id)
        setFeedback(null)
        try {
            await transitionAdminOrderToProcessingApi(token, order.id)
            setConfirmingOrder(null)
            setPickingOrder((current) => (current?.id === order.id ? null : current))
            setFeedback({ text: `Đơn hàng #${order.id} đã chuyển sang đang xử lý.` })
            setRevision(value => value + 1)
        } catch (error) {
            setConfirmingOrder(null)
            if (error.status === 403 && isWarehouseManager) {
                void refreshCurrentUser?.()
            }
            setFeedback({ error: true, text: error.message || 'Không thể cập nhật trạng thái đơn hàng.' })
            // Tải lại để đồng bộ nếu phản hồi bị mất nhưng backend đã xử lý yêu cầu.
            setRevision(value => value + 1)
        } finally {
            submitting.current = false
            setPendingOrderId(null)
        }
    }

    function pickSuggestedNextStage(events) {
        const stages = events.map((event) => event.stage)
        const allowed = getAllowedNextDeliveryStages(stages)
        if (allowed.length === 0) return ''
        const maxRank = stages.reduce(
            (max, stage) => Math.max(max, DELIVERY_STAGE_RANK[stage] ?? 0),
            0
        )
        return allowed.find((stage) => DELIVERY_STAGE_RANK[stage] > maxRank) ?? allowed[0]
    }

    function openOrderModal(order) {
        const events = order.trackingEvents ?? []
        const latestCode = [...events].reverse().find((e) => e.trackingCode)?.trackingCode ?? ''

        setPickingOrder(order)
        setTrackingStage(pickSuggestedNextStage(events))
        setTrackingNote('')
        setTrackingLocation('')
        setTrackingCode(latestCode)
        setTrackingError('')
    }

    async function handleAddTrackingEvent(event) {
        event.preventDefault()
        if (!pickingOrder || trackingBusy || pickingOrder.status !== OrderStatus.PROCESSING) return
        if (!trackingStage) return

        setTrackingBusy(true)
        setTrackingError('')
        try {
            const created = await addAdminOrderTrackingApi(token, pickingOrder.id, {
                stage: trackingStage,
                note: trackingNote,
                location: trackingLocation,
                trackingCode,
            })
            const updatedEvents = [...(pickingOrder.trackingEvents ?? []), created]
            setPickingOrder((current) =>
                current && current.id === pickingOrder.id
                    ? { ...current, trackingEvents: updatedEvents }
                    : current
            )
            setTrackingStage(pickSuggestedNextStage(updatedEvents))
            setTrackingNote('')
            setTrackingLocation('')
            if (created.trackingCode) {
                setTrackingCode(created.trackingCode)
            }
            setFeedback({
                text: `Đã cập nhật tiến độ đơn #${pickingOrder.id}: ${getDeliveryStageLabel(created.stage)}.`,
            })
            setRevision((value) => value + 1)
        } catch (err) {
            setTrackingError(err.message || 'Không thể cập nhật tiến độ giao hàng.')
        } finally {
            setTrackingBusy(false)
        }
    }

    if (!currentUser) return <Navigate to="/login" replace />
    if (!canManageOrders) return <Navigate to="/" replace />

    return (
        <div className="mgmt-page">
            <div className="mgmt-head">
                <div>
                    <h1>Xử lý đơn hàng</h1>
                    <p>
                        {isWarehouseManager
                            ? `Kiểm tra đơn đã thanh toán tại ${assignedWarehouse?.name || `Kho #${currentUser.assignedWarehouseId ?? '?'}`} và chuyển sang đang xử lý.`
                            : 'Kiểm tra đơn đã thanh toán và chuyển sang xử lý tại kho.'}
                    </p>
                </div>
                <div className="mgmt-head__actions">
                    {isWarehouseManager && (
                        <span className="mgmt-badge mgmt-badge--muted">
                            Kho phụ trách: {assignedWarehouse?.name || `Kho #${currentUser.assignedWarehouseId ?? '?'}`}
                        </span>
                    )}
                    <button
                        type="button"
                        className="mgmt-btn mgmt-btn--ghost"
                        disabled={!currentResult}
                        onClick={() => setRevision((value) => value + 1)}
                    >
                        {!currentResult ? 'Đang tải…' : 'Tải lại'}
                    </button>
                </div>
            </div>

            <section className="mgmt-card">
                <div className="mgmt-card__head">
                    <div className="mgmt-head__actions" role="tablist" aria-label="Lọc trạng thái đơn hàng">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={status === OrderStatus.PAID}
                            className={`mgmt-btn mgmt-btn--sm ${status === OrderStatus.PAID ? 'mgmt-btn--primary' : 'mgmt-btn--ghost'}`}
                            onClick={() => changeStatus(OrderStatus.PAID)}
                        >
                            Chờ xử lý
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={status === OrderStatus.PROCESSING}
                            className={`mgmt-btn mgmt-btn--sm ${status === OrderStatus.PROCESSING ? 'mgmt-btn--primary' : 'mgmt-btn--ghost'}`}
                            onClick={() => changeStatus(OrderStatus.PROCESSING)}
                        >
                            Đang xử lý
                        </button>
                    </div>
                    {pagination && (
                        <span className="mgmt-badge mgmt-badge--muted">
                            {pagination.total} đơn hàng
                        </span>
                    )}
                </div>

                {feedback && (
                    <div
                        className={`mgmt-feedback${feedback.error ? ' mgmt-feedback--error' : ''}`}
                        role={feedback.error ? 'alert' : 'status'}
                    >
                        <span>{feedback.text}</span>
                        <button
                            type="button"
                            className="mgmt-feedback__close"
                            aria-label="Đóng thông báo"
                            onClick={() => setFeedback(null)}
                        >
                            ×
                        </button>
                    </div>
                )}
                {currentResult?.error ? (
                    <div className="mgmt-empty" role="alert">
                        <strong>Không tải được danh sách đơn hàng</strong>
                        {currentResult.error.message}
                        <button type="button" className="mgmt-btn mgmt-btn--ghost" onClick={() => setRevision(value => value + 1)}>
                            Thử lại
                        </button>
                    </div>
                ) : !currentResult ? (
                    <div className="mgmt-empty" role="status">Đang tải danh sách đơn hàng…</div>
                ) : orders.length === 0 ? (
                    <div className="mgmt-empty">
                        <strong>{status === OrderStatus.PAID ? 'Không có đơn chờ xử lý' : 'Chưa có đơn đang xử lý'}</strong>
                        {status === OrderStatus.PAID
                            ? 'Các đơn đã thanh toán sẽ xuất hiện ở đây.'
                            : 'Đơn sẽ xuất hiện ở đây sau khi được bắt đầu xử lý.'}
                    </div>
                ) : (
                    <>
                        <div className="mgmt-table-wrap">
                            <table className="mgmt-table">
                                <thead>
                                    <tr>
                                        <th className="num--center">Mã đơn</th>
                                        <th>Khách hàng</th>
                                        <th>Kho xử lý</th>
                                        <th className="num--center">Số lượng</th>
                                        <th className="num">Tổng tiền</th>
                                        <th>Ngày đặt</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td className="num--center">#{order.id}</td>
                                            <td>{order.customerUsername || '—'}</td>
                                            <td>{order.fulfillmentWarehouseName}</td>
                                            <td className="num--center">{order.itemCount}</td>
                                            <td className="num">{formatCurrency(order.totalAmount)}</td>
                                            <td>{formatDateTime(order.createdAt)}</td>
                                            <td><span className={`mgmt-badge ${status === OrderStatus.PAID ? 'mgmt-badge--warning' : 'mgmt-badge--success'}`}>{getOrderStatusLabel(order.status)}</span></td>
                                            <td>
                                                <div className="mgmt-head__actions">
                                                    <button
                                                        type="button"
                                                        className="mgmt-btn mgmt-btn--ghost mgmt-btn--sm"
                                                        onClick={() => openOrderModal(order)}
                                                    >
                                                        {status === OrderStatus.PROCESSING ? 'Sản phẩm & Tiến độ' : 'Xem sản phẩm'}
                                                    </button>
                                                    {status === OrderStatus.PAID && (
                                                        <button
                                                            type="button"
                                                            className="mgmt-btn mgmt-btn--primary mgmt-btn--sm"
                                                            disabled={pendingOrderId !== null}
                                                            onClick={() => handleStartProcessing(order)}
                                                        >
                                                            {pendingOrderId === order.id ? 'Đang cập nhật…' : 'Bắt đầu xử lý'}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {pagination && (
                            <ProductPagination
                                page={pagination.page}
                                totalPages={pagination.totalPages}
                                getPageHref={getPageHref}
                                ariaLabel="Phân trang đơn hàng"
                            />
                        )}
                    </>
                )}
            </section>

            {pickingOrder && (
                <div
                    className="mgmt-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setPickingOrder(null)
                        }
                    }}
                >
                    <div
                        className="mgmt-modal mgmt-modal--wide"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="picking-list-title"
                        style={{ padding: '16px 24px' }}
                    >
                        <div
                            className="mgmt-modal__head"
                            style={{ paddingBottom: 10, borderBottom: '1px solid #f4f4f5' }}
                        >
                            <h2 id="picking-list-title" className="mgmt-modal__title">
                                Phiếu soạn hàng — Đơn #{pickingOrder.id}
                            </h2>
                            <button
                                type="button"
                                className="icon-btn mgmt-modal__close"
                                onClick={() => setPickingOrder(null)}
                                aria-label="Đóng phiếu soạn hàng"
                            >
                                <LucideIcon name="x" size={18} strokeWidth={1.75} />
                            </button>
                        </div>

                        <div className="mgmt-modal__scroll" style={{ paddingTop: 12, paddingBottom: 4 }}>
                            <div
                                style={{
                                    background: '#fafafa',
                                    border: '1px solid #e4e4e7',
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    marginBottom: '16px',
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                    gap: '10px 16px',
                                }}
                            >
                                <div>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                        Kho xuất
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#18181b' }}>
                                        {pickingOrder.fulfillmentWarehouseName || '—'}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                        Khách hàng
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#18181b' }}>
                                        {pickingOrder.customerUsername || '—'}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                        Ngày đặt
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#18181b' }}>
                                        {formatDateTime(pickingOrder.createdAt)}
                                    </div>
                                </div>

                                {pickingOrder.shippingAddress && (
                                    <>
                                        <div>
                                            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                                Người nhận
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#18181b' }}>
                                                {pickingOrder.shippingAddress.fullName || '—'}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                                Số điện thoại
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#18181b' }}>
                                                {pickingOrder.shippingAddress.phone || '—'}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                                Địa chỉ giao
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#18181b' }}>
                                                {pickingOrder.shippingAddress.addressLine}, {pickingOrder.shippingAddress.province}
                                            </div>
                                        </div>
                                        {pickingOrder.shippingAddress.note && (
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#09090b', marginBottom: '2px' }}>
                                                    Ghi chú
                                                </div>
                                                <div style={{ fontSize: '13px', color: '#18181b' }}>
                                                    {pickingOrder.shippingAddress.note}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <div
                                className="mgmt-table-wrap"
                                style={{
                                    marginBottom: 16,
                                    border: '1px solid #e4e4e7',
                                    borderRadius: 8,
                                }}
                            >
                                <table className="mgmt-table mgmt-table--compact" style={{ minWidth: 520, fontSize: 13 }}>
                                    <thead>
                                        <tr>
                                            <th style={{ padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: '#18181b' }}>Mã SP</th>
                                            <th style={{ padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: '#18181b' }}>Sản phẩm</th>
                                            <th className="num--center" style={{ padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: '#18181b', whiteSpace: 'nowrap' }}>SL cần lấy</th>
                                            <th className="num" style={{ padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: '#18181b', whiteSpace: 'nowrap' }}>Đơn giá</th>
                                            <th className="num" style={{ padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: '#18181b', whiteSpace: 'nowrap' }}>Thành tiền</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pickingOrder.items.map((item) => (
                                            <tr key={item.productId}>
                                                <td style={{ padding: '10px 14px' }}>#{item.productId}</td>
                                                <td style={{ padding: '10px 14px' }}>{item.productNameSnapshot}</td>
                                                <td className="num--center" style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                                                    {item.quantity}
                                                </td>
                                                <td className="num" style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                                                    {formatCurrency(item.unitPriceSnapshot)}
                                                </td>
                                                <td className="num" style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                                                    {formatCurrency(item.lineTotal)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                        {(pickingOrder.status === OrderStatus.PROCESSING ||
                            pickingOrder.status === OrderStatus.COMPLETED ||
                            (pickingOrder.trackingEvents?.length ?? 0) > 0) && (() => {
                            const existingEvents = pickingOrder.trackingEvents ?? []
                            const reversedEvents = [...existingEvents].reverse()
                            const isProcessingOrder = pickingOrder.status === OrderStatus.PROCESSING
                            const isCompletedOrder = pickingOrder.status === OrderStatus.COMPLETED
                            const allowedNextStages = isProcessingOrder
                                ? getAllowedNextDeliveryStages(existingEvents.map((ev) => ev.stage))
                                : []
                            const latestTrackingCode =
                                reversedEvents.find((ev) => ev.trackingCode)?.trackingCode ?? null
                            const isRepeatingTransit =
                                trackingStage === DeliveryStage.IN_TRANSIT &&
                                existingEvents.some((ev) => ev.stage === DeliveryStage.IN_TRANSIT)

                            return (
                            <div
                                style={{
                                    border: '1px solid #e4e4e7',
                                    borderRadius: '8px',
                                    padding: '14px 16px',
                                    marginBottom: '8px',
                                    background: '#fafafa',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                                    <h3 style={{ margin: 0, fontSize: 13.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#09090b' }}>
                                        Tiến độ giao / nhận hàng
                                    </h3>
                                    {latestTrackingCode && (
                                        <span className="mgmt-badge mgmt-badge--muted" style={{ fontFamily: 'monospace', fontSize: 11.5 }}>
                                            Mã vận đơn: {latestTrackingCode}
                                        </span>
                                    )}
                                </div>

                                <DeliveryTimeline
                                    events={existingEvents}
                                    compact
                                    emptyClassName="mgmt-note"
                                    emptyText="Chưa có mốc vận chuyển bổ sung."
                                />

                                {isCompletedOrder ? (
                                    <div
                                        style={{
                                            marginTop: 12,
                                            padding: '10px 12px',
                                            borderRadius: 6,
                                            background: '#f0fdf4',
                                            border: '1px solid #bbf7d0',
                                            color: '#166534',
                                            fontSize: 12.5,
                                            fontWeight: 500,
                                        }}
                                    >
                                        Giao hàng đã hoàn tất — Khách hàng đã xác nhận đã nhận hàng.
                                    </div>
                                ) : !isProcessingOrder ? null : allowedNextStages.length === 0 ? (
                                    <div
                                        style={{
                                            marginTop: 12,
                                            padding: '10px 12px',
                                            borderRadius: 6,
                                            background: '#f0fdf4',
                                            border: '1px solid #bbf7d0',
                                            color: '#166534',
                                            fontSize: 12.5,
                                        }}
                                    >
                                        Đơn hàng đã đạt mốc vận chuyển cuối (Đang giao đến bạn) và đang chờ khách hàng xác nhận đã nhận hàng.
                                    </div>
                                ) : (
                                <form
                                    onSubmit={handleAddTrackingEvent}
                                    style={{
                                        display: 'grid',
                                        gap: 10,
                                        marginTop: 12,
                                        paddingTop: 12,
                                        borderTop: '1px solid #e4e4e7',
                                    }}
                                >
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                        <div>
                                            <label htmlFor="tracking-stage-select" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                                Mốc tiến độ tiếp theo
                                            </label>
                                            <MgmtPicker
                                                id="tracking-stage-select"
                                                ariaLabel="Mốc tiến độ tiếp theo"
                                                containerStyle={{ width: '100%' }}
                                                value={trackingStage}
                                                options={ADMIN_TRACKABLE_STAGES.map((stageOption) => ({
                                                    value: stageOption,
                                                    label: getDeliveryStageLabel(stageOption),
                                                    disabled: !allowedNextStages.includes(stageOption),
                                                }))}
                                                onChange={(val) => setTrackingStage(val)}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="tracking-code-input" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                                {trackingStage === DeliveryStage.HANDED_TO_CARRIER
                                                    ? 'Mã vận đơn (tự sinh nếu bỏ trống)'
                                                    : 'Mã vận đơn (tuỳ chọn)'}
                                            </label>
                                            <input
                                                id="tracking-code-input"
                                                type="text"
                                                className="mgmt-input"
                                                style={{ width: '100%' }}
                                                maxLength={64}
                                                placeholder={
                                                    trackingStage === DeliveryStage.HANDED_TO_CARRIER
                                                        ? `VD: GHN-884120 (hoặc để trống tự sinh MW-...)`
                                                        : 'VD: GHN-884120'
                                                }
                                                value={trackingCode}
                                                onChange={(e) => setTrackingCode(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                        <div>
                                            <label htmlFor="tracking-location-input" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                                {isRepeatingTransit ? 'Địa điểm / bưu cục mới' : 'Địa điểm (tuỳ chọn)'}
                                            </label>
                                            <input
                                                id="tracking-location-input"
                                                type="text"
                                                className="mgmt-input"
                                                style={{ width: '100%' }}
                                                maxLength={160}
                                                placeholder={
                                                    isRepeatingTransit
                                                        ? 'Nhập bưu cục / kho trung chuyển mới...'
                                                        : 'VD: Kho phân loại HCM'
                                                }
                                                value={trackingLocation}
                                                onChange={(e) => setTrackingLocation(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="tracking-note-input" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                                Ghi chú (tuỳ chọn)
                                            </label>
                                            <input
                                                id="tracking-note-input"
                                                type="text"
                                                className="mgmt-input"
                                                style={{ width: '100%' }}
                                                maxLength={255}
                                                placeholder={
                                                    isRepeatingTransit
                                                        ? 'Mô tả chặng trung chuyển mới...'
                                                        : 'Mô tả chi tiết...'
                                                }
                                                value={trackingNote}
                                                onChange={(e) => setTrackingNote(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    {isRepeatingTransit && (
                                        <p style={{ margin: 0, color: '#52525b', fontSize: 12 }}>
                                            Để thêm chặng trung chuyển, vui lòng nhập địa điểm bưu cục hoặc ghi chú khác với chặng liền trước.
                                        </p>
                                    )}
                                    {trackingError && (
                                        <p role="alert" style={{ margin: 0, color: '#dc2626', fontSize: 13 }}>
                                            {trackingError}
                                        </p>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 2 }}>
                                        <button
                                            type="submit"
                                            className="mgmt-btn mgmt-btn--ghost mgmt-btn--sm"
                                            style={{ padding: '0 14px', fontWeight: 500 }}
                                            disabled={trackingBusy || !trackingStage}
                                        >
                                            {trackingBusy ? 'Đang lưu tiến độ…' : 'Cập nhật tiến độ'}
                                        </button>
                                    </div>
                                </form>
                                )}
                            </div>
                            )
                        })()}
                        </div>

                        <div
                            className="mgmt-modal__actions"
                            style={{
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingTop: 12,
                                borderTop: '1px solid #f4f4f5',
                            }}
                        >
                            <span style={{ fontSize: 14, fontWeight: 700 }}>
                                Tổng ({pickingOrder.itemCount} sản phẩm): {formatCurrency(pickingOrder.totalAmount)}
                            </span>
                            <div className="mgmt-head__actions">
                                <button
                                    type="button"
                                    className="mgmt-btn mgmt-btn--ghost"
                                    onClick={() => setPickingOrder(null)}
                                >
                                    Đóng
                                </button>
                                {pickingOrder.status === OrderStatus.PAID && (
                                    <button
                                        type="button"
                                        className="mgmt-btn mgmt-btn--primary"
                                        disabled={pendingOrderId !== null}
                                        onClick={() => handleStartProcessing(pickingOrder)}
                                    >
                                        {pendingOrderId === pickingOrder.id ? 'Đang cập nhật…' : 'Bắt đầu xử lý'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {confirmingOrder && (
                <div
                    className="mgmt-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && pendingOrderId === null) {
                            setConfirmingOrder(null)
                        }
                    }}
                >
                    <div
                        className="mgmt-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="confirm-process-order-title"
                        style={{ maxWidth: 380, padding: '20px 22px' }}
                    >
                        <div className="mgmt-modal__head">
                            <h3
                                id="confirm-process-order-title"
                                className="mgmt-modal__title"
                                style={{ fontSize: 16 }}
                            >
                                Xác nhận bắt đầu xử lý
                            </h3>
                        </div>
                        <p className="mgmt-modal__body" style={{ margin: '10px 0 18px', fontSize: 13.5 }}>
                            Chuyển đơn <strong>#{confirmingOrder.id}</strong> sang trạng thái{' '}
                            <strong>Đang xử lý</strong>? Khách hàng sẽ không thể hủy đơn sau bước này.
                        </p>
                        <div className="mgmt-modal__actions">
                            <button
                                type="button"
                                className="mgmt-btn mgmt-btn--ghost mgmt-btn--sm"
                                disabled={pendingOrderId !== null}
                                onClick={() => setConfirmingOrder(null)}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                className="mgmt-btn mgmt-btn--primary mgmt-btn--sm"
                                disabled={pendingOrderId !== null}
                                onClick={confirmStartProcessing}
                            >
                                {pendingOrderId === confirmingOrder.id ? 'Đang cập nhật…' : 'Xác nhận'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminOrderProcessingPage

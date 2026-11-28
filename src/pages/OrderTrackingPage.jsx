import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCustomerOrder } from '../hooks/useCustomerOrder.js'
import { cancelOrderApi, confirmOrderReceivedApi } from '../services/orderApi.js'
import { acquireActionKey, clearActionKey } from '../services/requestKeys.js'
import {
    OrderStatus,
    PaymentResult,
    PAYMENT_RESULT_LABELS,
    getDeliveryStageLabel,
    getOrderStatusLabel,
    formatCurrency,
    formatDateTime,
} from '../constants/order'
import './OrderTrackingPage.css'

const PROGRESS_STEPS = [
    { key: OrderStatus.PENDING_PAYMENT, label: 'Chờ thanh toán' },
    { key: OrderStatus.PAID, label: 'Đã thanh toán' },
    { key: OrderStatus.PROCESSING, label: 'Đang xử lý' },
    { key: OrderStatus.COMPLETED, label: 'Hoàn tất' },
]

function OrderTrackingPage() {
    const { orderId } = useParams()
    const { currentUser, token, authLoading } = useAuth()
    const { order, loading, error, reload } = useCustomerOrder(token, orderId)
    const [feedback, setFeedback] = useState(null)
    const [busy, setBusy] = useState(false)
    const [needsReconciliation, setNeedsReconciliation] = useState(false)
    const [confirmModal, setConfirmModal] = useState(null)

    useEffect(() => {
        if (!confirmModal) return undefined
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKeyDown = (event) => {
            if (event.key === 'Escape' && !busy) {
                setConfirmModal(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = previousOverflow
        }
    }, [confirmModal, busy])

    if (authLoading) {
        return <div className="order-tracking-state">Đang kiểm tra phiên...</div>
    }

    if (!currentUser) {
        return <Navigate to="/" replace />
    }

    if (currentUser.role !== 'CUSTOMER') {
        return (
            <div className="order-tracking-state">
                <h1 style={{ marginTop: 0 }}>Không có quyền truy cập</h1>
                <p style={{ marginBottom: 0, color: '#52525b' }}>
                    Chức năng theo dõi đơn hàng chỉ dành cho khách hàng.
                </p>
            </div>
        )
    }

    if (loading) {
        return <div className="order-tracking-state">Đang tải chi tiết đơn hàng...</div>
    }

    if (error || !order) {
        return (
            <div className="order-tracking-state order-tracking-state--error" role="alert">
                <h1 style={{ color: '#991b1b', marginTop: 0, fontSize: 20 }}>
                    {error?.status === 403
                        ? 'Từ chối truy cập đơn hàng'
                        : 'Không tìm thấy đơn hàng'}
                </h1>
                <p style={{ color: '#7f1d1d', fontSize: 14 }}>
                    {error?.status === 404
                        ? 'Không tìm thấy đơn hàng hoặc bạn không có quyền xem đơn hàng này.'
                        : error?.message || 'Không tìm thấy thông tin đơn hàng.'}
                </p>
                <Link
                    to="/orders"
                    className="order-tracking-btn order-tracking-btn--primary"
                    style={{ marginTop: 8 }}
                >
                    Quay về lịch sử đơn hàng của tôi
                </Link>
            </div>
        )
    }

    const isPendingPayment = order.status === OrderStatus.PENDING_PAYMENT
    const isPaid = order.status === OrderStatus.PAID
    const isProcessing = order.status === OrderStatus.PROCESSING
    const isCancelled = order.status === OrderStatus.CANCELLED
    const isReconciling = Boolean(order.paymentInProgress) || needsReconciliation
    const canCancel = order.canCancel && !busy && !isReconciling
    const canConfirmReceipt = isProcessing && !busy

    const currentStepIndex = PROGRESS_STEPS.findIndex(
        (step) => step.key === order.status
    )

    // Xử lý hủy đơn hàng (UC11: SR-CAN-01..04, BR-05, BR-06)
    const handleCancelOrder = () => {
        if (!order?.canCancel || busy || needsReconciliation || order.paymentInProgress) return
        const confirmMsg = order.status === OrderStatus.PAID
            ? `Hủy đơn #${order.id} đã thanh toán? Hàng sẽ hoàn về ${order.fulfillmentWarehouseName}.`
            : `Hủy đơn #${order.id} đang chờ thanh toán? Hàng giữ sẽ được giải phóng.`
        setConfirmModal({
            type: 'cancel',
            title: 'Xác nhận hủy đơn hàng',
            message: confirmMsg,
            confirmLabel: 'Hủy đơn hàng',
        })
    }

    const executeCancelOrder = async () => {
        if (!order?.canCancel || busy || needsReconciliation || order.paymentInProgress) return
        const scope = `cancel:${currentUser.id}:${order.id}`
        setBusy(true)
        try {
            await cancelOrderApi(token, order.id, acquireActionKey(scope))
            clearActionKey(scope)
            setConfirmModal(null)
            setFeedback({ ok: true, isWarning: false, message: 'Đã hủy đơn hàng.' })
            reload()
        } catch (err) {
            setConfirmModal(null)
            const unknown = err.status === 503 || err.code === 'REQUEST_OUTCOME_UNKNOWN'
            if (unknown) setNeedsReconciliation(true)
            setFeedback({
                ok: false,
                isWarning: unknown,
                message: unknown
                    ? 'Chưa rõ kết quả hủy. Kiểm tra lại trạng thái trước khi thử lại.'
                    : err.message,
            })
            reload()
        } finally {
            setBusy(false)
        }
    }

    const handleConfirmReceipt = () => {
        if (!canConfirmReceipt) return
        setConfirmModal({
            type: 'receipt',
            title: 'Xác nhận đã nhận hàng',
            message: `Xác nhận bạn đã nhận đơn hàng #${order.id}? Sau khi xác nhận, đơn sẽ chuyển sang Hoàn tất.`,
            confirmLabel: 'Xác nhận',
        })
    }

    const executeConfirmReceipt = async () => {
        if (!canConfirmReceipt) return
        setBusy(true)
        setFeedback(null)
        try {
            await confirmOrderReceivedApi(token, order.id)
            setConfirmModal(null)
            setFeedback({
                ok: true,
                isWarning: false,
                message: 'Đã xác nhận nhận hàng. Đơn hàng đã được hoàn tất.',
            })
            reload()
        } catch (err) {
            setConfirmModal(null)
            setFeedback({
                ok: false,
                isWarning: err.status === 503 || err.isNetworkError,
                message: err.status === 503 || err.isNetworkError
                    ? 'Chưa rõ kết quả xác nhận. Đang tải lại trạng thái đơn hàng; bạn có thể xác nhận lại nếu đơn vẫn đang xử lý.'
                    : err.message,
            })
            reload()
        } finally {
            setBusy(false)
        }
    }

    const isCompleted = order.status === OrderStatus.COMPLETED

    return (
        <div className="order-tracking-page">
            <div className="order-tracking-container">
                <div>
                    <Link to="/orders" className="order-tracking-back">
                        ← Quay lại lịch sử mua hàng
                    </Link>

                    <div className="order-tracking-header">
                        <div>
                            <h1>Chi tiết &amp; Theo dõi đơn hàng #{order.id}</h1>
                            <p className="order-tracking-sub">
                                Ngày đặt: <strong>{formatDateTime(order.createdAt)}</strong> • Cập nhật lần cuối:{' '}
                                <strong>{formatDateTime(order.updatedAt)}</strong>
                            </p>
                        </div>

                        <span
                            className={`order-tracking-status-pill ${
                                isPaid || isCompleted
                                    ? 'order-tracking-status-pill--paid'
                                    : isCancelled
                                      ? 'order-tracking-status-pill--cancelled'
                                      : 'order-tracking-status-pill--pending'
                            }`}
                        >
                            {getOrderStatusLabel(order.status)}
                        </span>
                    </div>
                </div>

                {feedback && (
                    <div
                        role="alert"
                        className={`order-tracking-feedback ${
                            feedback.ok
                                ? 'order-tracking-feedback--ok'
                                : feedback.isWarning
                                  ? 'order-tracking-feedback--warn'
                                  : 'order-tracking-feedback--err'
                        }`}
                    >
                        <span>{feedback.message}</span>
                        <button
                            type="button"
                            className="order-tracking-feedback__close"
                            aria-label="Đóng thông báo"
                            onClick={() => setFeedback(null)}
                        >
                            ×
                        </button>
                    </div>
                )}

                {isCancelled ? (
                    <div className="order-tracking-feedback order-tracking-feedback--err">
                        <strong>Đơn hàng đã bị hủy</strong> vào lúc{' '}
                        {formatDateTime(order.cancelledAt)}. Tồn kho tại{' '}
                        <strong>{order.fulfillmentWarehouseName}</strong> đã được cập nhật hoàn trả đúng quy định.
                    </div>
                ) : (
                    <div className="order-tracking-steps">
                        {PROGRESS_STEPS.map((step, index) => {
                            const isCurrent = index === currentStepIndex
                            const isDone = index < currentStepIndex
                            return (
                                <div
                                    key={step.key}
                                    className={`order-tracking-step${
                                        isCurrent
                                            ? ' order-tracking-step--current'
                                            : isDone
                                              ? ' order-tracking-step--done'
                                              : ''
                                    }`}
                                >
                                    <span className="order-tracking-step-num">Bước {index + 1}</span>
                                    <span className="order-tracking-step-label">{step.label}</span>
                                </div>
                            )
                        })}
                    </div>
                )}

                <section className="order-tracking-card">
                    <h2 className="order-tracking-card-title">Thông tin đơn hàng &amp; Giao nhận</h2>
                    <div className="order-tracking-info-grid">
                        {order.shippingAddress && (
                            <>
                                <div className="order-tracking-info-item">
                                    <span className="order-tracking-info-label">Người nhận</span>
                                    <span className="order-tracking-info-val">
                                        {order.shippingAddress.fullName} — {order.shippingAddress.phone}
                                    </span>
                                </div>
                                <div className="order-tracking-info-item">
                                    <span className="order-tracking-info-label">Địa chỉ giao hàng</span>
                                    <span className="order-tracking-info-val">
                                        {order.shippingAddress.addressLine}, {order.shippingAddress.province}
                                    </span>
                                </div>
                            </>
                        )}

                        <div className="order-tracking-info-item">
                            <span className="order-tracking-info-label">Kho thực hiện đơn</span>
                            <span className="order-tracking-info-val">{order.fulfillmentWarehouseName}</span>
                        </div>

                        <div className="order-tracking-info-item">
                            <span className="order-tracking-info-label">Trạng thái tồn kho</span>
                            <span className="order-tracking-info-val">
                                {isPaid || isProcessing || isCompleted
                                    ? `Đã xuất / giữ đủ hàng tại ${order.fulfillmentWarehouseName}.`
                                    : isCancelled
                                      ? `Đã giải phóng/hoàn trả tồn kho về ${order.fulfillmentWarehouseName}.`
                                      : order.reservationActive
                                        ? `Đang giữ đủ toàn bộ sản phẩm tại ${order.fulfillmentWarehouseName}.`
                                        : 'Hàng giữ đã được giải phóng sau lần thanh toán chưa hoàn tất. Khi thử lại thanh toán sẽ kiểm tra và giữ hàng lại.'}
                            </span>
                        </div>

                        {order.shippingAddress?.note && (
                            <div className="order-tracking-info-item order-tracking-info-item--full">
                                <span className="order-tracking-info-label">Ghi chú giao hàng</span>
                                <span className="order-tracking-info-val" style={{ fontWeight: 400, color: '#52525b' }}>
                                    {order.shippingAddress.note}
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                <section className="order-tracking-card">
                    <h2 className="order-tracking-card-title">Tiến độ giao / nhận hàng chi tiết</h2>
                    {order.trackingEvents?.length > 0 ? (
                        <ol className="order-tracking-timeline">
                            {[...order.trackingEvents].reverse().map((event, idx) => (
                                <li
                                    key={event.id ?? `${event.stage}-${idx}`}
                                    className={`order-tracking-event${
                                        idx === 0 ? ' order-tracking-event--latest' : ''
                                    }`}
                                >
                                    <div className="order-tracking-event-head">
                                        <span className="order-tracking-event-title">
                                            {getDeliveryStageLabel(event.stage)}
                                        </span>
                                        <span className="order-tracking-event-time">
                                            {formatDateTime(event.createdAt)}
                                        </span>
                                    </div>
                                    {event.note && (
                                        <p className="order-tracking-event-note">{event.note}</p>
                                    )}
                                    {(event.location || event.trackingCode) && (
                                        <p className="order-tracking-event-meta">
                                            {event.location ? `Địa điểm: ${event.location}` : ''}
                                            {event.location && event.trackingCode ? ' · ' : ''}
                                            {event.trackingCode ? `Mã vận đơn: ${event.trackingCode}` : ''}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="order-tracking-empty-text">
                            {isCancelled
                                ? 'Đơn hàng đã hủy trước khi chuyển sang giai đoạn giao nhận.'
                                : 'Chưa có cập nhật vận chuyển chi tiết. Tiến độ sẽ hiển thị sau khi kho bắt đầu xử lý đơn hàng.'}
                        </p>
                    )}
                </section>

                {isPendingPayment && (
                    <section className="order-tracking-card order-tracking-card--muted order-tracking-action-bar">
                        <div className="order-tracking-action-info">
                            <h2>Đơn hàng đang chờ thanh toán</h2>
                            <p className="order-tracking-action-desc">
                                {isReconciling
                                    ? 'Đơn hàng đang có giao dịch chờ đối soát kết quả. Vui lòng kiểm tra lại sau giây lát.'
                                    : 'Vui lòng quay lại màn hình thanh toán để quét mã QR hoặc hoàn tất đơn hàng.'}
                            </p>
                        </div>

                        {!isReconciling && (
                            <Link
                                to={`/order-result/${order.id}`}
                                className="order-tracking-btn order-tracking-btn--primary"
                            >
                                Quay lại trang thanh toán →
                            </Link>
                        )}
                    </section>
                )}

                <section className="order-tracking-card">
                    <h2 className="order-tracking-card-title">Danh sách sản phẩm trong đơn</h2>
                    <div className="order-tracking-table-wrap">
                        <table className="order-tracking-table">
                            <thead>
                                <tr>
                                    <th>Mã SP</th>
                                    <th>Tên sản phẩm</th>
                                    <th className="num">Đơn giá lúc đặt</th>
                                    <th className="num">Số lượng</th>
                                    <th className="num">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item) => (
                                    <tr key={item.productId}>
                                        <td style={{ color: '#71717a' }}>#{item.productId}</td>
                                        <td style={{ fontWeight: 600 }}>{item.productNameSnapshot}</td>
                                        <td className="num">{formatCurrency(item.unitPriceSnapshot)}</td>
                                        <td className="num">{item.quantity}</td>
                                        <td className="num" style={{ fontWeight: 600 }}>
                                            {formatCurrency(item.lineTotal)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="order-tracking-table-foot">
                        {order.voucherCode && Number(order.discountAmount) > 0 && (
                            <div className="order-tracking-discount">
                                Đã áp dụng mã {order.voucherCode}: -{formatCurrency(order.discountAmount)}
                            </div>
                        )}
                        <div className="order-tracking-total">
                            Tổng cộng: {formatCurrency(order.totalAmount)}
                        </div>
                    </div>
                </section>

                {order.paymentAttempts?.length > 0 && (
                    <section className="order-tracking-card">
                        <h2 className="order-tracking-card-title">
                            Lịch sử các lần thanh toán ({order.paymentAttempts.length})
                        </h2>
                        <div className="order-tracking-table-wrap">
                            <table className="order-tracking-table">
                                <thead>
                                    <tr>
                                        <th>Lần</th>
                                        <th>Kết quả</th>
                                        <th>Thời gian</th>
                                        <th>Chi tiết</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.paymentAttempts.map((att) => (
                                        <tr key={att.id ?? att.attemptNumber}>
                                            <td>#{att.attemptNumber}</td>
                                            <td
                                                style={{
                                                    fontWeight: 600,
                                                    color:
                                                        att.result === PaymentResult.SUCCESS
                                                            ? '#166534'
                                                            : att.result === 'PENDING'
                                                              ? '#b45309'
                                                              : '#b91c1c',
                                                }}
                                            >
                                                {att.result === 'PENDING'
                                                    ? 'Đang xử lý/đối soát'
                                                    : PAYMENT_RESULT_LABELS[att.result] || att.result}
                                            </td>
                                            <td>{formatDateTime(att.createdAt)}</td>
                                            <td>{att.note}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {isProcessing && (
                    <section className="order-tracking-card order-tracking-card--muted order-tracking-action-bar">
                        <div className="order-tracking-action-info">
                            <h2>Bạn đã nhận được hàng?</h2>
                            <p className="order-tracking-action-desc">
                                Chỉ xác nhận sau khi bạn đã nhận đơn hàng. Xác nhận sẽ chuyển trạng thái đơn sang Hoàn tất.
                            </p>
                        </div>
                        <button
                            type="button"
                            disabled={!canConfirmReceipt}
                            onClick={handleConfirmReceipt}
                            className="order-tracking-btn order-tracking-btn--primary"
                        >
                            {busy ? 'Đang xác nhận…' : 'Xác nhận đã nhận hàng'}
                        </button>
                    </section>
                )}

                <section className="order-tracking-card order-tracking-action-bar">
                    <div className="order-tracking-action-info">
                        <p className="order-tracking-action-desc">
                            {isReconciling ? (
                                <>
                                    Đơn hàng đang có giao dịch <strong>Đang đối soát</strong> nên tạm khóa hủy đơn.
                                </>
                            ) : canCancel ? (
                                <>
                                    Bạn có thể hủy đơn hàng này. Khi hủy, tồn kho tại{' '}
                                    <strong>{order.fulfillmentWarehouseName}</strong> sẽ được{' '}
                                    {isPaid ? 'hoàn trả lại vào kho.' : 'hủy giữ chỗ tại kho.'}
                                </>
                            ) : (
                                <>
                                    Đơn hàng đang ở trạng thái{' '}
                                    <strong>{getOrderStatusLabel(order.status)}</strong> nên không thể hủy (chỉ có thể hủy khi đơn đang Chờ thanh toán hoặc Đã thanh toán).
                                </>
                            )}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={!canCancel}
                        onClick={handleCancelOrder}
                        className="order-tracking-btn order-tracking-btn--danger"
                    >
                        {busy ? 'Đang xử lý...' : isReconciling ? 'Đang đối soát' : 'Hủy đơn hàng'}
                    </button>
                </section>
            </div>

            {confirmModal && (
                <div
                    className="order-tracking-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !busy) {
                            setConfirmModal(null)
                        }
                    }}
                >
                    <div
                        className="order-tracking-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="order-tracking-confirm-title"
                    >
                        <h3 id="order-tracking-confirm-title" className="order-tracking-modal__title">
                            {confirmModal.title}
                        </h3>
                        <p className="order-tracking-modal__body">{confirmModal.message}</p>
                        <div className="order-tracking-modal__actions">
                            <button
                                type="button"
                                className="order-tracking-btn order-tracking-btn--ghost order-tracking-btn--sm"
                                disabled={busy}
                                onClick={() => setConfirmModal(null)}
                            >
                                Đóng
                            </button>
                            <button
                                type="button"
                                className={`order-tracking-btn order-tracking-btn--sm ${
                                    confirmModal.type === 'cancel'
                                        ? 'order-tracking-btn--danger'
                                        : 'order-tracking-btn--primary'
                                }`}
                                disabled={busy}
                                onClick={
                                    confirmModal.type === 'cancel'
                                        ? executeCancelOrder
                                        : executeConfirmReceipt
                                }
                            >
                                {busy ? 'Đang xử lý…' : confirmModal.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default OrderTrackingPage

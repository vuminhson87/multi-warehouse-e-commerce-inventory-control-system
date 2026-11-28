import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductContext'
import { useCart } from '../context/CartContext'
import { useCustomerOrders } from '../hooks/useCustomerOrders.js'
import { cancelOrderApi } from '../services/orderApi.js'
import { acquireActionKey, clearActionKey } from '../services/requestKeys.js'
import ProductPagination from '../components/ProductPagination'
import ProductThumb from '../components/ProductThumb'
import LucideIcon from '../components/LucideIcon'
import {
    OrderStatus,
    getOrderStatusLabel,
    formatCurrency,
} from '../constants/order'
import './PurchaseHistoryPage.css'

const STATUS_TABS = [
    { value: 'ALL', label: 'Tất cả' },
    { value: OrderStatus.PENDING_PAYMENT, label: 'Chờ thanh toán' },
    { value: OrderStatus.PAID, label: 'Chờ xác nhận' },
    { value: OrderStatus.PROCESSING, label: 'Đang giao' },
    { value: OrderStatus.COMPLETED, label: 'Hoàn thành' },
    { value: OrderStatus.CANCELLED, label: 'Đã hủy' },
]

function formatOrderDate(isoString) {
    if (!isoString) return '—'
    const d = new Date(isoString)
    if (Number.isNaN(d.getTime())) return '—'
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

function PurchaseHistoryPage() {
    const { currentUser, token, authLoading } = useAuth()
    const { products } = useProducts()
    const { addToCart } = useCart()
    const location = useLocation()
    const navigate = useNavigate()
    const returnOrderId = location.state?.returnToOrderResult || null

    const [statusFilter, setStatusFilter] = useState('ALL')
    const [searchInput, setSearchInput] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [page, setPage] = useState(1)
    const [feedback, setFeedback] = useState(null)
    const [busyOrderId, setBusyOrderId] = useState(null)
    const [confirmCancelOrder, setConfirmCancelOrder] = useState(null)

    useEffect(() => {
        if (!confirmCancelOrder) return undefined
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKeyDown = (event) => {
            if (event.key === 'Escape' && !busyOrderId) {
                setConfirmCancelOrder(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = previousOverflow
        }
    }, [confirmCancelOrder, busyOrderId])

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim())
            setPage(1)
        }, 300)
        return () => clearTimeout(timer)
    }, [searchInput])

    const { orders: myOrders, pagination, loading, error, reload } =
        useCustomerOrders(token, statusFilter, page, debouncedSearch)

    if (authLoading) {
        return <div className="orders-page">Đang kiểm tra phiên...</div>
    }

    if (!currentUser) {
        return <Navigate to="/" replace />
    }

    if (currentUser.role !== 'CUSTOMER') {
        return (
            <div className="orders-page">
                <h1 className="orders-page__title">Không có quyền truy cập</h1>
                <p className="orders-page__subtitle">
                    Chức năng lịch sử mua hàng chỉ dành cho khách hàng.
                </p>
            </div>
        )
    }

    const handleTabChange = (nextStatus) => {
        setStatusFilter(nextStatus)
        setPage(1)
        setFeedback(null)
    }

    const handleCancelOrder = (order) => {
        if (busyOrderId || !order.canCancel) return
        setConfirmCancelOrder(order)
    }

    const executeCancelOrder = async () => {
        const order = confirmCancelOrder
        if (!order || busyOrderId || !order.canCancel) return
        const scope = `cancel:${currentUser.id}:${order.id}`
        setBusyOrderId(order.id)
        try {
            await cancelOrderApi(token, order.id, acquireActionKey(scope))
            clearActionKey(scope)
            setConfirmCancelOrder(null)
            setFeedback({ ok: true, message: `Đã hủy đơn #${order.id}.` })
            if (
                statusFilter !== 'ALL' &&
                statusFilter !== OrderStatus.CANCELLED &&
                myOrders.length === 1 &&
                page > 1
            ) {
                setPage((p) => Math.max(1, p - 1))
            } else {
                reload()
            }
        } catch (err) {
            setConfirmCancelOrder(null)
            setFeedback({
                ok: false,
                message:
                    err.status === 503
                        ? 'Chưa xác định được kết quả hủy. Hãy tải lại lịch sử để kiểm tra, không gửi lệnh hủy mới ngay.'
                        : err.message,
            })
            reload()
        } finally {
            setBusyOrderId(null)
        }
    }

    // Thêm các sản phẩm còn kinh doanh & còn tồn vào giỏ hàng để khách kiểm tra trước khi đặt lại.
    const handleBuyAgain = (order) => {
        let addedCount = 0
        const skipped = []

        for (const item of order.items) {
            const product = products.find((p) => Number(p.id) === Number(item.productId))
            if (!product || (product.status ?? 'ACTIVE') !== 'ACTIVE') {
                skipped.push(`${item.productNameSnapshot} (ngừng kinh doanh)`)
                continue
            }

            const available = Number(product.maxAvailable ?? 0)
            if (available <= 0) {
                skipped.push(`${item.productNameSnapshot} (hết hàng)`)
                continue
            }

            const qtyToAdd = Math.min(item.quantity, available)
            const ok = addToCart(product, qtyToAdd, { silent: true })
            if (ok) {
                addedCount += 1
            } else {
                skipped.push(`${item.productNameSnapshot} (vượt giới hạn giỏ hàng)`)
            }
        }

        if (addedCount === 0) {
            setFeedback({
                ok: false,
                message: `Không thể mua lại đơn #${order.id}: ${skipped.join(', ') || 'sản phẩm không khả dụng'}.`,
            })
            return
        }

        if (skipped.length > 0) {
            setFeedback({
                ok: true,
                message: `Đã thêm ${addedCount} sản phẩm vào giỏ. Bỏ qua: ${skipped.join(', ')}.`,
            })
        }

        navigate('/cart')
    }

    return (
        <div className="orders-page">
            {returnOrderId && (
                <div className="order-return-bar">
                    <span>
                        Bạn vừa rời khỏi màn hình thanh toán{' '}
                        <strong>Đơn hàng #{returnOrderId}</strong>.
                    </span>
                    <Link
                        to={`/order-result/${returnOrderId}`}
                        className="order-return-link"
                    >
                        ← Quay lại thanh toán đơn #{returnOrderId}
                    </Link>
                </div>
            )}

            <header className="orders-page__header">
                <h1 className="orders-page__title">Lịch sử mua hàng</h1>
                <p className="orders-page__subtitle">
                    Danh sách các đơn hàng của tài khoản{' '}
                    <strong>{currentUser.username}</strong> ({pagination.total} đơn)
                </p>
            </header>

            <nav className="orders-tabs" role="tablist" aria-label="Lọc trạng thái đơn hàng">
                {STATUS_TABS.map((tab) => {
                    const active = statusFilter === tab.value
                    return (
                        <button
                            key={tab.value}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            data-status-tab={tab.value}
                            className={`orders-tab${active ? ' orders-tab--active' : ''}`}
                            onClick={() => handleTabChange(tab.value)}
                        >
                            {tab.label}
                        </button>
                    )
                })}
            </nav>

            <div className="orders-search">
                <span className="orders-search__icon">
                    <LucideIcon name="search" size={17} />
                </span>
                <input
                    type="search"
                    className="orders-search__input"
                    placeholder="Tìm kiếm theo mã đơn hàng hoặc tên sản phẩm..."
                    aria-label="Tìm kiếm theo mã đơn hàng hoặc tên sản phẩm"
                    value={searchInput}
                    maxLength={100}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
                {searchInput && (
                    <button
                        type="button"
                        className="orders-search__clear"
                        aria-label="Xóa từ khóa tìm kiếm"
                        onClick={() => setSearchInput('')}
                    >
                        <LucideIcon name="x" size={16} />
                    </button>
                )}
            </div>

            {feedback && (
                <div
                    role="alert"
                    className={`orders-feedback ${
                        feedback.ok ? 'orders-feedback--ok' : 'orders-feedback--err'
                    }`}
                >
                    <span>{feedback.message}</span>
                    <button
                        type="button"
                        className="orders-feedback__close"
                        aria-label="Đóng thông báo"
                        onClick={() => setFeedback(null)}
                    >
                        ×
                    </button>
                </div>
            )}

            {loading ? (
                <div className="orders-state-box">
                    <p style={{ margin: 0 }}>Đang tải danh sách đơn hàng...</p>
                </div>
            ) : error ? (
                <div role="alert" className="orders-state-box orders-state-box--error">
                    <p style={{ margin: '0 0 12px', fontWeight: 500 }}>
                        {error.message || 'Không thể tải danh sách đơn hàng.'}
                    </p>
                    <button
                        type="button"
                        className="order-btn order-btn--dark"
                        onClick={reload}
                    >
                        Thử lại
                    </button>
                </div>
            ) : myOrders.length === 0 ? (
                <div className="orders-state-box">
                    <p style={{ margin: '0 0 16px' }}>
                        {debouncedSearch
                            ? `Không tìm thấy đơn hàng nào khớp với "${debouncedSearch}".`
                            : statusFilter === 'ALL'
                              ? 'Bạn chưa có đơn hàng nào.'
                              : 'Không có đơn hàng nào trong mục này.'}
                    </p>
                    {debouncedSearch ? (
                        <button
                            type="button"
                            className="order-btn order-btn--outline"
                            onClick={() => setSearchInput('')}
                        >
                            Xóa bộ lọc tìm kiếm
                        </button>
                    ) : (
                        <Link to="/products" className="order-btn order-btn--dark">
                            Khám phá sản phẩm
                        </Link>
                    )}
                </div>
            ) : (
                <div className="orders-list">
                    {myOrders.map((order) => {
                        const isPending = order.status === OrderStatus.PENDING_PAYMENT
                        const canBuyAgain =
                            order.status === OrderStatus.COMPLETED ||
                            order.status === OrderStatus.CANCELLED

                        return (
                            <article key={order.id} className="order-card">
                                <div className="order-card__head">
                                    <div className="order-card__meta">
                                        <span className="order-card__warehouse">
                                            <LucideIcon name="warehouse" size={17} />
                                            {order.fulfillmentWarehouseName}
                                        </span>
                                        <span className="order-card__divider" aria-hidden="true">|</span>
                                        <span className="order-card__code">
                                            Mã đơn: #{order.id}
                                        </span>
                                        <span className="order-card__divider" aria-hidden="true">|</span>
                                        <span className="order-card__date">
                                            {formatOrderDate(order.createdAt)}
                                        </span>
                                    </div>

                                    <span
                                        className={`order-status-badge order-status-badge--${order.status}`}
                                    >
                                        {getOrderStatusLabel(order.status)}
                                    </span>
                                </div>

                                {isPending && (
                                    <div
                                        className={`order-card__notice${
                                            order.reservationActive
                                                ? ' order-card__notice--active'
                                                : ''
                                        }`}
                                    >
                                        {order.reservationActive
                                            ? 'Đang giữ hàng tại kho — vui lòng hoàn tất thanh toán trước khi hết hạn.'
                                            : 'Hàng giữ đã giải phóng — bạn vẫn có thể thử lại thanh toán nếu kho còn đủ hàng.'}
                                    </div>
                                )}

                                <div className="order-card__items">
                                    {order.items.map((item) => {
                                        const catalogProduct = products.find(
                                            (p) => Number(p.id) === Number(item.productId)
                                        )
                                        const thumbProduct = {
                                            id: item.productId,
                                            name: item.productNameSnapshot,
                                            category: catalogProduct?.category ?? '',
                                            imageUrl:
                                                item.imageUrl ?? catalogProduct?.imageUrl ?? null,
                                        }

                                        return (
                                            <div key={item.productId} className="order-item-row">
                                                <div className="order-item-row__left">
                                                    <div className="order-item-row__thumb">
                                                        <ProductThumb product={thumbProduct} />
                                                    </div>
                                                    <div className="order-item-row__info">
                                                        <span className="order-item-row__name">
                                                            {item.productNameSnapshot}
                                                        </span>
                                                        <span className="order-item-row__qty">
                                                            x{item.quantity}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className="order-item-row__price">
                                                    {formatCurrency(item.lineTotal)}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>

                                <div className="order-card__foot">
                                    <div className="order-card__total-row">
                                        {order.discountAmount > 0 && (
                                            <span className="order-card__discount">
                                                Đã giảm {formatCurrency(order.discountAmount)}
                                                {order.voucherCode ? ` (${order.voucherCode})` : ''}
                                            </span>
                                        )}
                                        <span className="order-card__total">
                                            Tổng tiền: {formatCurrency(order.totalAmount)}
                                        </span>
                                    </div>

                                    <div className="order-card__actions">
                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="order-btn order-btn--outline"
                                        >
                                            Xem chi tiết &amp; Theo dõi
                                        </Link>

                                        {isPending && (
                                            <button
                                                type="button"
                                                className="order-btn order-btn--pay"
                                                disabled={Boolean(order.paymentInProgress)}
                                                onClick={() =>
                                                    navigate(`/order-result/${order.id}`)
                                                }
                                            >
                                                {order.paymentInProgress
                                                    ? 'Đang đối soát'
                                                    : order.paymentAttempts?.length > 0
                                                      ? 'Thử lại thanh toán'
                                                      : 'Thanh toán ngay'}
                                            </button>
                                        )}

                                        {order.canCancel && (
                                            <button
                                                type="button"
                                                className="order-btn order-btn--danger"
                                                disabled={
                                                    Boolean(busyOrderId) ||
                                                    Boolean(order.paymentInProgress)
                                                }
                                                onClick={() => handleCancelOrder(order)}
                                            >
                                                {busyOrderId === order.id
                                                    ? 'Đang hủy...'
                                                    : 'Hủy đơn hàng'}
                                            </button>
                                        )}

                                        {canBuyAgain && (
                                            <button
                                                type="button"
                                                className="order-btn order-btn--dark"
                                                onClick={() => handleBuyAgain(order)}
                                            >
                                                Mua lại
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}

            <ProductPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
                disabled={loading}
                ariaLabel="Phân trang lịch sử mua hàng"
            />

            {confirmCancelOrder && (
                <div
                    className="orders-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !busyOrderId) {
                            setConfirmCancelOrder(null)
                        }
                    }}
                >
                    <div
                        className="orders-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="orders-cancel-confirm-title"
                    >
                        <h3 id="orders-cancel-confirm-title" className="orders-modal__title">
                            Xác nhận hủy đơn hàng
                        </h3>
                        <p className="orders-modal__body">
                            Bạn chắc chắn muốn hủy đơn <strong>#{confirmCancelOrder.id}</strong>?
                        </p>
                        <div className="orders-modal__actions">
                            <button
                                type="button"
                                className="order-btn order-btn--outline"
                                disabled={Boolean(busyOrderId)}
                                onClick={() => setConfirmCancelOrder(null)}
                            >
                                Đóng
                            </button>
                            <button
                                type="button"
                                className="order-btn order-btn--danger"
                                disabled={Boolean(busyOrderId)}
                                onClick={executeCancelOrder}
                            >
                                {busyOrderId === confirmCancelOrder.id
                                    ? 'Đang hủy…'
                                    : 'Hủy đơn hàng'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PurchaseHistoryPage

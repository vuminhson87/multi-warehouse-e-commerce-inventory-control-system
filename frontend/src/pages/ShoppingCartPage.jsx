import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './ShoppingCartPage.css'

function ShoppingCartPage() {
    const {
        cartItems,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        fulfillmentWarehouse,
        stockLoading,
        stockError,
    } = useCart()

    const navigate = useNavigate()
    const totalPrice = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    )

    const hasDiscontinuedItems = cartItems.some((item) => item.isDiscontinued)
    const hasInsufficientStockItems = cartItems.some(
        (item) => item.isOutOfStock || item.isInsufficientStock
    )
    const isOrderUnfulfillable =
        cartItems.length > 0 && !fulfillmentWarehouse

    return (
        <>
            <div className="cart-page">
                <h1>Giỏ hàng của bạn</h1>

                {cartItems.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon">
                            <svg
                                width="64"
                                height="64"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="9" cy="21" r="1" />
                                <circle cx="20" cy="21" r="1" />
                                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                            </svg>
                        </div>

                        <h2>Giỏ hàng của bạn đang trống</h2>

                        <p>
                            Bạn chưa thêm sản phẩm nào vào giỏ hàng.
                            Hãy khám phá những sản phẩm công nghệ phù hợp với bạn nhé!
                        </p>

                        <button
                            className="cart-empty-button"
                            onClick={() => navigate('/products')}
                        >
                            Khám phá sản phẩm →
                        </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                        <div className="cart-items">
                            {cartItems.map((item) => (
                                <div key={item.id} className="cart-item-card">
                                    <div className="cart-item-thumb">
                                        {item.imageUrl ? (
                                            <img src={item.imageUrl} alt={item.name} />
                                        ) : (
                                            <span className="cart-item-thumb-placeholder">Ảnh SP</span>
                                        )}
                                    </div>

                                    <div className="cart-item-info">
                                        {item.category && (
                                            <span className="cart-item-category">
                                                {item.category}
                                            </span>
                                        )}
                                        <h2>
                                            {item.name}
                                            {item.isDiscontinued && (
                                                <span className="cart-item-badge cart-item-badge--danger">
                                                    [Đã ngừng kinh doanh]
                                                </span>
                                            )}
                                            {!item.isDiscontinued && item.isOutOfStock && (
                                                <span className="cart-item-badge cart-item-badge--warn">
                                                    [Hiện đã hết hàng]
                                                </span>
                                            )}
                                            {!item.isDiscontinued &&
                                                !item.isOutOfStock &&
                                                item.isInsufficientStock && (
                                                    <span className="cart-item-badge cart-item-badge--warn">
                                                        [Tồn khả dụng tại một kho chỉ còn {item.availableStock}]
                                                    </span>
                                                )}
                                        </h2>

                                        <p className="cart-item-unit-price">
                                            Đơn giá: {item.price.toLocaleString('vi-VN')} VNĐ
                                        </p>
                                    </div>

                                    <div className="cart-item-actions">
                                        <span className="cart-item-subtotal">
                                            {(item.price * item.quantity).toLocaleString('vi-VN')} VNĐ
                                        </span>

                                        <div className="cart-item-controls">
                                            <div className="cart-qty-stepper">
                                                <button
                                                    type="button"
                                                    aria-label={`Giảm số lượng ${item.name}`}
                                                    onClick={() => decreaseQuantity(item.id)}
                                                >
                                                    -
                                                </button>

                                                <span className="cart-qty-value">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    aria-label={`Tăng số lượng ${item.name}`}
                                                    disabled={
                                                        item.isDiscontinued ||
                                                        stockLoading ||
                                                        Boolean(stockError) ||
                                                        item.quantity >= 100
                                                    }
                                                    onClick={() => increaseQuantity(item.id)}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                className="cart-item-remove"
                                                onClick={() => removeFromCart(item.id)}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <h2>Tóm tắt đơn hàng</h2>

                            <div className="cart-summary-products">
                                {cartItems.map((item) => (
                                    <div className="cart-summary-product" key={item.id}>
                                        <div>
                                            <strong>{item.name}</strong>
                                            <p>Số lượng: {item.quantity}</p>
                                        </div>

                                        <span>
                                            {(item.price * item.quantity).toLocaleString('vi-VN')} VNĐ
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <p className="cart-summary-total">
                                Tổng tạm tính: {totalPrice.toLocaleString('vi-VN')} VNĐ
                            </p>

                            {stockLoading && <p role="status">Đang kiểm tra tình trạng tồn kho…</p>}
                            {stockError && <p role="alert">Không thể tải tồn kho. Hãy thử tải lại trang trước khi đặt hàng.</p>}

                            {hasDiscontinuedItems && (
                                <p style={{ color: '#dc2626', fontWeight: 'bold' }}>
                                    Có sản phẩm đã ngừng kinh doanh trong giỏ hàng.
                                    Vui lòng xóa trước khi tiến hành thanh toán.
                                </p>
                            )}

                            {!stockLoading && !stockError && hasInsufficientStockItems && (
                                <p style={{ color: '#b45309', fontWeight: 'bold' }}>
                                    Tồn kho hiện tại không đủ cho số lượng trong giỏ.
                                    Hãy giảm số lượng hoặc xóa sản phẩm trước khi thanh toán.
                                </p>
                            )}

                            {fulfillmentWarehouse && (
                                <div className="cart-summary-fulfillment">
                                    <p>
                                        Dự kiến kho xuất hàng:{' '}
                                        <strong>{fulfillmentWarehouse.name}</strong>{' '}
                                        (toàn bộ đơn hàng được giao từ một kho)
                                    </p>
                                </div>
                            )}

                            {!stockLoading && !stockError && isOrderUnfulfillable && (
                                <div
                                    style={{
                                        background: '#fffbeb',
                                        border: '1px solid #fcd34d',
                                        padding: '12px 16px',
                                        borderRadius: '6px',
                                        margin: '15px 0',
                                    }}
                                >
                                    <p
                                        style={{
                                            color: '#92400e',
                                            fontWeight: 'bold',
                                            margin: 0,
                                        }}
                                    >
                                        Không có kho nào đủ hàng cho toàn bộ giỏ
                                    </p>
                                    <p
                                        style={{
                                            color: '#78350f',
                                            margin: '6px 0 0',
                                            fontSize: '0.9rem',
                                        }}
                                    >
                                        Không có kho nào hiện đáp ứng đủ tất cả mặt hàng trong giỏ.
                                        Hãy điều chỉnh số lượng hoặc sản phẩm trước khi thanh toán.
                                    </p>
                                </div>
                            )}

                            <button
                                disabled={hasDiscontinuedItems || stockLoading || Boolean(stockError) || hasInsufficientStockItems || isOrderUnfulfillable}
                                onClick={() => navigate('/checkout')}
                            >
                                Tiến hành thanh toán
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default ShoppingCartPage

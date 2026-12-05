import './CartNoticeToast.css'

export default function CartNoticeToast({ message, isVisible, onClose }) {
    if (!message) return null

    return (
        <div
            className={`cart-notice-toast ${isVisible ? 'is-visible' : ''}`}
            role="alert"
            aria-live="assertive"
        >
            <span className="cart-notice-icon" aria-hidden="true">
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
            </span>

            <div className="cart-notice-body">
                <p className="cart-notice-title">Thông báo giỏ hàng</p>
                <p className="cart-notice-message">{message}</p>
            </div>

            <button
                type="button"
                className="cart-notice-close"
                onClick={onClose}
                aria-label="Đóng thông báo"
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>
        </div>
    )
}

-- 01: Tạo tài khoản guest (Khách vãng lai) và 2 đơn hàng mẫu.
-- Lưu ý: Hệ thống yêu cầu JWT CUSTOMER khi đặt đơn (orders.customer_id NOT NULL),
-- không có guest checkout ẩn danh nên tạo tài khoản guest để demo luồng khách vãng lai.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    101,
    'guest',
    'guest@example.com',
    '2026-09-15 09:00:00',
    '$2b$10$lYQWOFZYGVED2uTVfl8KWu9TDab3FkJkSLkh8iJxcwe7IFjfi0C0a',
    'Khách vãng lai',
    'CUSTOMER',
    NULL,
    true,
    2,
    false,
    '2026-09-15 09:00:00',
    '2026-10-22 14:40:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1001, 101, 1, 'Completed',
    NULL, 0.00, 1780000.00,
    'Khách vãng lai', '0901112233', 'TP. Hồ Chí Minh',
    '120 Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3', 'Giao giờ hành chính',
    2, '2026-09-18 10:15:00', '2026-09-21 15:20:00', '2026-09-18 10:18:00', NULL
),
(
    1002, 101, 2, 'Cancelled',
    NULL, 0.00, 1850000.00,
    'Khách vãng lai', '0901112233', 'Hà Nội',
    '45 Thái Hà, Phường Trung Liệt, Quận Đống Đa', 'Gọi trước khi giao',
    1, '2026-10-22 14:30:00', '2026-10-22 14:40:00', NULL, '2026-10-22 14:40:00'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10001, 1001, 2,  'Logitech G304', 790000.00, 1, 790000.00),
(10002, 1001, 26, 'Củ sạc nhanh Anker GaNPrime 65W 3 cổng', 990000.00, 1, 990000.00),
(10003, 1002, 29, 'Balo Laptop Tomtoc Slash Premium 16"', 1850000.00, 1, 1850000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20001, 1001, 1, 2,  1, 'CONSUMED', '2026-09-18 10:30:00', '2026-09-18 10:15:00', NULL, '2026-09-18 10:18:00'),
(20002, 1001, 1, 26, 1, 'CONSUMED', '2026-09-18 10:30:00', '2026-09-18 10:15:00', NULL, '2026-09-18 10:18:00'),
(20003, 1002, 2, 29, 1, 'RELEASED', '2026-10-22 14:45:00', '2026-10-22 14:30:00', '2026-10-22 14:40:00', NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30001, 1001, 'SUCCEEDED', 1780000.00, 'SEED-PAY-1001', NULL, '2026-09-18 10:17:00', '2026-09-18 10:18:00'),
(30002, 1002, 'FAILED',    1850000.00, 'SEED-PAY-1002F', 'Khách hàng hủy giao dịch trước khi chuyển khoản.', '2026-10-22 14:32:00', '2026-10-22 14:33:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40001, 1001, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-18 11:00:00'),
(40002, 1001, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-18 14:20:00'),
(40003, 1001, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-100101', 2, '2026-09-19 08:30:00'),
(40004, 1001, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 3', 'MW-2026-100101', 2, '2026-09-20 09:45:00'),
(40005, 1001, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 3, TP. Hồ Chí Minh', 'MW-2026-100101', 2, '2026-09-21 08:30:00'),
(40006, 1001, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-100101', 101, '2026-09-21 15:20:00')
ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));

COMMIT;

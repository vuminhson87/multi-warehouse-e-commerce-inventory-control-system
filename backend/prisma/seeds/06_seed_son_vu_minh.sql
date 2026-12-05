-- 06: Tạo tài khoản Sơn Vũ Minh (username: sonvuminh) và 2 đơn hàng mẫu.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    106,
    'sonvuminh',
    'sonvuminh@example.com',
    '2026-11-01 10:00:00',
    '$2b$10$.Q9a2aOoRFh17Z/HQlKxOuN.rnp6UlmUtS7hgDKUBMHzMoymsR0vG',
    'Sơn Vũ Minh',
    'CUSTOMER',
    NULL,
    true,
    3,
    false,
    '2026-11-01 10:00:00',
    '2026-12-04 14:18:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1019, 106, 1, 'Completed',
    NULL, 0.00, 24340000.00,
    'Sơn Vũ Minh', '0966554405', 'TP. Hồ Chí Minh',
    '88 Lê Lợi, Phường Bến Thành, Quận 1', 'Giao giờ trưa',
    2, '2026-11-04 10:30:00', '2026-11-07 15:45:00', '2026-11-04 10:33:00', NULL
),
(
    1020, 106, 2, 'Paid',
    NULL, 0.00, 25180000.00,
    'Sơn Vũ Minh', '0966554405', 'Hải Phòng',
    '35 Lạch Tray, Phường Lạch Tray, Quận Ngô Quyền', 'Bọc chống sốc kỹ',
    1, '2026-12-04 14:15:00', '2026-12-04 14:18:00', '2026-12-04 14:18:00', NULL
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10034, 1019, 10, 'Acer Swift Go 14 AI OLED', 22490000.00, 1, 22490000.00),
(10035, 1019, 29, 'Balo Laptop Tomtoc Slash Premium 16"', 1850000.00, 1, 1850000.00),
(10036, 1020, 14, 'iPhone 15 128GB', 19490000.00, 1, 19490000.00),
(10037, 1020, 44, 'Apple AirPods Pro 2 MagSafe (USB-C)', 5690000.00, 1, 5690000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20034, 1019, 1, 10, 1, 'CONSUMED', '2026-11-04 10:45:00', '2026-11-04 10:30:00', NULL, '2026-11-04 10:33:00'),
(20035, 1019, 1, 29, 1, 'CONSUMED', '2026-11-04 10:45:00', '2026-11-04 10:30:00', NULL, '2026-11-04 10:33:00'),
(20036, 1020, 2, 14, 1, 'CONSUMED', '2026-12-04 14:30:00', '2026-12-04 14:15:00', NULL, '2026-12-04 14:18:00'),
(20037, 1020, 2, 44, 1, 'CONSUMED', '2026-12-04 14:30:00', '2026-12-04 14:15:00', NULL, '2026-12-04 14:18:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30018, 1019, 'SUCCEEDED', 24340000.00, 'SEED-PAY-1019', NULL, '2026-11-04 10:32:00', '2026-11-04 10:33:00'),
(30019, 1020, 'SUCCEEDED', 25180000.00, 'SEED-PAY-1020', NULL, '2026-12-04 14:17:00', '2026-12-04 14:18:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40057, 1019, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-11-04 11:15:00'),
(40058, 1019, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-11-04 15:30:00'),
(40059, 1019, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-101901', 2, '2026-11-05 09:00:00'),
(40060, 1019, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 1', 'MW-2026-101901', 2, '2026-11-06 10:00:00'),
(40061, 1019, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 1, TP. Hồ Chí Minh', 'MW-2026-101901', 2, '2026-11-07 08:30:00'),
(40062, 1019, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-101901', 106, '2026-11-07 15:45:00')
ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));

COMMIT;

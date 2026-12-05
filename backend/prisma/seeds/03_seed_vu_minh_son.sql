-- 03: Tạo tài khoản Vũ Minh Sơn (username: vuminhson) và 4 đơn hàng mẫu.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    103,
    'vuminhson',
    'vuminhson@example.com',
    '2026-09-10 10:00:00',
    '$2b$10$cn7aOfMZtIDYwQyslvRLYufrK9//4HekPD.3tk5y1wIxQfCke2/pa',
    'Vũ Minh Sơn',
    'CUSTOMER',
    NULL,
    true,
    11,
    true,
    '2026-09-10 10:00:00',
    '2026-12-03 14:20:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1008, 103, 2, 'Completed',
    'WELCOME15VMS', 7228500.00, 40961500.00,
    'Vũ Minh Sơn', '0987654302', 'Hà Nội',
    '64 Trần Duy Hưng, Phường Trung Hòa, Quận Cầu Giấy', 'Giao giờ hành chính',
    2, '2026-09-14 13:20:00', '2026-09-17 16:40:00', '2026-09-14 13:22:00', NULL
),
(
    1009, 103, 1, 'Completed',
    NULL, 0.00, 12830000.00,
    'Vũ Minh Sơn', '0987654302', 'TP. Hồ Chí Minh',
    '312 Cách Mạng Tháng 8, Phường 10, Quận 3', NULL,
    2, '2026-10-19 19:05:00', '2026-10-22 10:15:00', '2026-10-19 19:08:00', NULL
),
(
    1010, 103, 3, 'Processing',
    NULL, 0.00, 34990000.00,
    'Vũ Minh Sơn', '0987654302', 'Đà Nẵng',
    '158 Nguyễn Văn Linh, Phường Vĩnh Trung, Quận Thanh Khê', 'Gọi trước khi giao hàng',
    1, '2026-12-01 08:50:00', '2026-12-03 14:20:00', '2026-12-01 08:53:00', NULL
),
(
    1011, 103, 2, 'Cancelled',
    NULL, 0.00, 31990000.00,
    'Vũ Minh Sơn', '0987654302', 'Hà Nội',
    '64 Trần Duy Hưng, Phường Trung Hòa, Quận Cầu Giấy', 'Đổi sang mẫu dung lượng cao hơn',
    2, '2026-11-10 10:00:00', '2026-11-10 10:45:00', '2026-11-10 10:03:00', '2026-11-10 10:45:00'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10013, 1008, 6,  'Dell XPS 13 Plus 9320', 42500000.00, 1, 42500000.00),
(10014, 1008, 44, 'Apple AirPods Pro 2 MagSafe (USB-C)', 5690000.00, 1, 5690000.00),
(10015, 1009, 45, 'Loa Bluetooth Marshall Stanmore III', 9990000.00, 1, 9990000.00),
(10016, 1009, 26, 'Củ sạc nhanh Anker GaNPrime 65W 3 cổng', 990000.00, 1, 990000.00),
(10017, 1009, 29, 'Balo Laptop Tomtoc Slash Premium 16"', 1850000.00, 1, 1850000.00),
(10018, 1010, 13, 'iPhone 16 Pro Max 256GB', 34990000.00, 1, 34990000.00),
(10019, 1011, 15, 'Samsung Galaxy S24 Ultra 5G', 31990000.00, 1, 31990000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20013, 1008, 2, 6,  1, 'CONSUMED', '2026-09-14 13:35:00', '2026-09-14 13:20:00', NULL, '2026-09-14 13:22:00'),
(20014, 1008, 2, 44, 1, 'CONSUMED', '2026-09-14 13:35:00', '2026-09-14 13:20:00', NULL, '2026-09-14 13:22:00'),
(20015, 1009, 1, 45, 1, 'CONSUMED', '2026-10-19 19:20:00', '2026-10-19 19:05:00', NULL, '2026-10-19 19:08:00'),
(20016, 1009, 1, 26, 1, 'CONSUMED', '2026-10-19 19:20:00', '2026-10-19 19:05:00', NULL, '2026-10-19 19:08:00'),
(20017, 1009, 1, 29, 1, 'CONSUMED', '2026-10-19 19:20:00', '2026-10-19 19:05:00', NULL, '2026-10-19 19:08:00'),
(20018, 1010, 3, 13, 1, 'CONSUMED', '2026-12-01 09:05:00', '2026-12-01 08:50:00', NULL, '2026-12-01 08:53:00'),
(20019, 1011, 2, 15, 1, 'CONSUMED', '2026-11-10 10:15:00', '2026-11-10 10:00:00', NULL, '2026-11-10 10:03:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30008, 1008, 'SUCCEEDED', 40961500.00, 'SEED-PAY-1008', NULL, '2026-09-14 13:21:00', '2026-09-14 13:22:00'),
(30009, 1009, 'SUCCEEDED', 12830000.00, 'SEED-PAY-1009', NULL, '2026-10-19 19:07:00', '2026-10-19 19:08:00'),
(30010, 1010, 'SUCCEEDED', 34990000.00, 'SEED-PAY-1010', NULL, '2026-12-01 08:52:00', '2026-12-01 08:53:00'),
(30011, 1011, 'SUCCEEDED', 31990000.00, 'SEED-PAY-1011', NULL, '2026-11-10 10:02:00', '2026-11-10 10:03:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40024, 1008, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Hà Nội', NULL, 5, '2026-09-14 14:10:00'),
(40025, 1008, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Hà Nội', NULL, 5, '2026-09-14 17:00:00'),
(40026, 1008, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Hà Nội', 'MW-2026-100801', 5, '2026-09-15 08:45:00'),
(40027, 1008, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Cầu Giấy', 'MW-2026-100801', 5, '2026-09-16 10:00:00'),
(40028, 1008, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận Cầu Giấy, Hà Nội', 'MW-2026-100801', 5, '2026-09-17 08:30:00'),
(40029, 1008, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-100801', 103, '2026-09-17 16:40:00'),

(40030, 1009, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-10-20 08:30:00'),
(40031, 1009, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-10-20 11:20:00'),
(40032, 1009, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-100901', 2, '2026-10-20 16:00:00'),
(40033, 1009, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 3', 'MW-2026-100901', 2, '2026-10-21 09:40:00'),
(40034, 1009, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 3, TP. Hồ Chí Minh', 'MW-2026-100901', 2, '2026-10-22 08:00:00'),
(40035, 1009, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-100901', 103, '2026-10-22 10:15:00'),

(40036, 1010, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Đà Nẵng', NULL, 6, '2026-12-01 10:15:00'),
(40037, 1010, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Đà Nẵng', NULL, 6, '2026-12-01 15:40:00'),
(40038, 1010, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Đà Nẵng', 'MW-2026-101001', 6, '2026-12-02 09:00:00'),
(40039, 1010, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Thanh Khê', 'MW-2026-101001', 6, '2026-12-03 14:20:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "vouchers" (
    "id", "code", "user_id", "discount_percent",
    "expires_at", "used_at", "used_order_id", "created_at"
) VALUES (
    102, 'WELCOME15VMS', 103, 15,
    '2026-12-31 23:59:59', '2026-09-14 13:20:00', 1008, '2026-09-10 10:30:00'
) ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));
SELECT setval(pg_get_serial_sequence('vouchers', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM vouchers), 1), 1));

COMMIT;

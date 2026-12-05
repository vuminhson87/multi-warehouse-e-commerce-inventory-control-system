-- 04: Tạo tài khoản Trần Hồ Duy Ân (username: tranhoduyan) và 4 đơn hàng mẫu.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    104,
    'tranhoduyan',
    'tranhoduyan@example.com',
    '2026-09-20 11:00:00',
    '$2b$10$jLqZ.6GO/izIydDEButvduZz406opV7jmwtjYOFus3mQp6wVu4kZ.',
    'Trần Hồ Duy Ân',
    'CUSTOMER',
    NULL,
    true,
    9,
    true,
    '2026-09-20 11:00:00',
    '2026-12-04 11:25:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1012, 104, 1, 'Completed',
    NULL, 0.00, 56370000.00,
    'Trần Hồ Duy Ân', '0933445503', 'TP. Hồ Chí Minh',
    '268 Lý Thường Kiệt, Phường 14, Quận 10', 'Kiểm tra kỹ niêm phong hộp',
    2, '2026-09-25 14:15:00', '2026-09-28 17:10:00', '2026-09-25 14:18:00', NULL
),
(
    1013, 104, 1, 'Processing',
    NULL, 0.00, 15480000.00,
    'Trần Hồ Duy Ân', '0933445503', 'Bình Dương',
    '112 Đại lộ Bình Dương, Phường Phú Hòa, TP. Thủ Dầu Một', NULL,
    1, '2026-12-02 17:30:00', '2026-12-03 10:05:00', '2026-12-02 17:33:00', NULL
),
(
    1014, 104, 3, 'Paid',
    NULL, 0.00, 5280000.00,
    'Trần Hồ Duy Ân', '0933445503', 'Đà Nẵng',
    '24 Lê Duẩn, Phường Thạch Thang, Quận Hải Châu', 'Giao buổi sáng',
    1, '2026-12-04 11:20:00', '2026-12-04 11:25:00', '2026-12-04 11:25:00', NULL
),
(
    1015, 104, 1, 'Cancelled',
    NULL, 0.00, 6890000.00,
    'Trần Hồ Duy Ân', '0933445503', 'TP. Hồ Chí Minh',
    '268 Lý Thường Kiệt, Phường 14, Quận 10', 'Đặt nhầm mẫu loa',
    1, '2026-10-28 20:10:00', '2026-10-28 20:18:00', NULL, '2026-10-28 20:18:00'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10020, 1012, 7,  'ASUS ROG Zephyrus G14', 48990000.00, 1, 48990000.00),
(10021, 1012, 49, 'Tai nghe Gaming không dây HyperX Cloud III', 3890000.00, 1, 3890000.00),
(10022, 1012, 28, 'Chuột Gaming Razer DeathAdder V3 Pro', 3490000.00, 1, 3490000.00),
(10023, 1013, 20, 'Xiaomi Redmi Note 13 Pro+ 5G', 9490000.00, 1, 9490000.00),
(10024, 1013, 42, 'Tai nghe True Wireless Sony WF-1000XM5', 5990000.00, 1, 5990000.00),
(10025, 1014, 46, 'Loa Di Động Marshall Emberton II', 4290000.00, 1, 4290000.00),
(10026, 1014, 26, 'Củ sạc nhanh Anker GaNPrime 65W 3 cổng', 990000.00, 1, 990000.00),
(10027, 1015, 48, 'Loa Trong Suốt Harman Kardon Aura Studio 4', 6890000.00, 1, 6890000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20020, 1012, 1, 7,  1, 'CONSUMED', '2026-09-25 14:30:00', '2026-09-25 14:15:00', NULL, '2026-09-25 14:18:00'),
(20021, 1012, 1, 49, 1, 'CONSUMED', '2026-09-25 14:30:00', '2026-09-25 14:15:00', NULL, '2026-09-25 14:18:00'),
(20022, 1012, 1, 28, 1, 'CONSUMED', '2026-09-25 14:30:00', '2026-09-25 14:15:00', NULL, '2026-09-25 14:18:00'),
(20023, 1013, 1, 20, 1, 'CONSUMED', '2026-12-02 17:45:00', '2026-12-02 17:30:00', NULL, '2026-12-02 17:33:00'),
(20024, 1013, 1, 42, 1, 'CONSUMED', '2026-12-02 17:45:00', '2026-12-02 17:30:00', NULL, '2026-12-02 17:33:00'),
(20025, 1014, 3, 46, 1, 'CONSUMED', '2026-12-04 11:35:00', '2026-12-04 11:20:00', NULL, '2026-12-04 11:25:00'),
(20026, 1014, 3, 26, 1, 'CONSUMED', '2026-12-04 11:35:00', '2026-12-04 11:20:00', NULL, '2026-12-04 11:25:00'),
(20027, 1015, 1, 48, 1, 'RELEASED', '2026-10-28 20:25:00', '2026-10-28 20:10:00', '2026-10-28 20:18:00', NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30012, 1012, 'SUCCEEDED', 56370000.00, 'SEED-PAY-1012', NULL, '2026-09-25 14:17:00', '2026-09-25 14:18:00'),
(30013, 1013, 'SUCCEEDED', 15480000.00, 'SEED-PAY-1013', NULL, '2026-12-02 17:32:00', '2026-12-02 17:33:00'),
(30014, 1014, 'SUCCEEDED', 5280000.00,  'SEED-PAY-1014', NULL, '2026-12-04 11:24:00', '2026-12-04 11:25:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40040, 1012, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-25 15:00:00'),
(40041, 1012, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-26 09:00:00'),
(40042, 1012, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-101201', 2, '2026-09-26 14:30:00'),
(40043, 1012, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 10', 'MW-2026-101201', 2, '2026-09-27 10:15:00'),
(40044, 1012, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 10, TP. Hồ Chí Minh', 'MW-2026-101201', 2, '2026-09-28 08:30:00'),
(40045, 1012, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-101201', 104, '2026-09-28 17:10:00'),

(40046, 1013, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-12-03 08:30:00'),
(40047, 1013, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-12-03 10:05:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "vouchers" (
    "id", "code", "user_id", "discount_percent",
    "expires_at", "used_at", "used_order_id", "created_at"
) VALUES (
    103, 'WELCOME05THDA', 104, 5,
    '2027-01-31 23:59:59', NULL, NULL, '2026-11-25 18:00:00'
) ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));
SELECT setval(pg_get_serial_sequence('vouchers', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM vouchers), 1), 1));

COMMIT;

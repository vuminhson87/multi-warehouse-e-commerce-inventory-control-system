-- 05: Tạo tài khoản Phạm Đức Thiện (username: phamducthien) và 3 đơn hàng mẫu.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    105,
    'phamducthien',
    'phamducthien@example.com',
    '2026-10-01 09:00:00',
    '$2b$10$nywOR43zouai7ZyK2feDTupTDrkfWScokHs9u.5VbpwbpUoEdQd6i',
    'Phạm Đức Thiện',
    'CUSTOMER',
    NULL,
    true,
    6,
    false,
    '2026-10-01 09:00:00',
    '2026-12-04 18:22:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1016, 105, 3, 'Completed',
    NULL, 0.00, 59380000.00,
    'Phạm Đức Thiện', '0977889904', 'Đà Nẵng',
    '54 Nguyễn Lương Bằng, Phường Hòa Khánh Bắc, Quận Liên Chiểu', 'Giao trong giờ hành chính',
    2, '2026-10-12 09:00:00', '2026-10-15 14:30:00', '2026-10-12 09:04:00', NULL
),
(
    1017, 105, 2, 'Processing',
    NULL, 0.00, 38990000.00,
    'Phạm Đức Thiện', '0977889904', 'Hà Nội',
    '144 Xuân Thủy, Phường Dịch Vọng Hậu, Quận Cầu Giấy', 'Gọi điện trước 30 phút',
    1, '2026-12-01 15:10:00', '2026-12-02 14:00:00', '2026-12-01 15:14:00', NULL
),
(
    1018, 105, 3, 'PendingPayment',
    NULL, 0.00, 24900000.00,
    'Phạm Đức Thiện', '0977889904', 'Đà Nẵng',
    '54 Nguyễn Lương Bằng, Phường Hòa Khánh Bắc, Quận Liên Chiểu', NULL,
    0, '2026-12-04 18:20:00', '2026-12-04 18:22:00', NULL, NULL
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10028, 1016, 8,  'Lenovo ThinkPad X1 Carbon Gen 11', 41900000.00, 1, 41900000.00),
(10029, 1016, 31, 'Dell UltraSharp 27 4K USB-C U2723QE', 14500000.00, 1, 14500000.00),
(10030, 1016, 30, 'Hub chuyển đổi HyperDrive USB-C 10-in-1 Dual 4K', 2190000.00, 1, 2190000.00),
(10031, 1016, 2,  'Logitech G304', 790000.00, 1, 790000.00),
(10032, 1017, 9,  'HP Spectre x360 14', 38990000.00, 1, 38990000.00),
(10033, 1018, 37, 'Samsung ViewFinity S9 27" 5K Matte Display', 24900000.00, 1, 24900000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20028, 1016, 3, 8,  1, 'CONSUMED', '2026-10-12 09:15:00', '2026-10-12 09:00:00', NULL, '2026-10-12 09:04:00'),
(20029, 1016, 3, 31, 1, 'CONSUMED', '2026-10-12 09:15:00', '2026-10-12 09:00:00', NULL, '2026-10-12 09:04:00'),
(20030, 1016, 3, 30, 1, 'CONSUMED', '2026-10-12 09:15:00', '2026-10-12 09:00:00', NULL, '2026-10-12 09:04:00'),
(20031, 1016, 3, 2,  1, 'CONSUMED', '2026-10-12 09:15:00', '2026-10-12 09:00:00', NULL, '2026-10-12 09:04:00'),
(20032, 1017, 2, 9,  1, 'CONSUMED', '2026-12-01 15:25:00', '2026-12-01 15:10:00', NULL, '2026-12-01 15:14:00'),
(20033, 1018, 3, 37, 1, 'EXPIRED',  '2026-12-04 18:35:00', '2026-12-04 18:20:00', '2026-12-04 18:35:00', NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30015, 1016, 'SUCCEEDED',  59380000.00, 'SEED-PAY-1016', NULL, '2026-10-12 09:03:00', '2026-10-12 09:04:00'),
(30016, 1017, 'SUCCEEDED',  38990000.00, 'SEED-PAY-1017', NULL, '2026-12-01 15:13:00', '2026-12-01 15:14:00'),
(30017, 1018, 'INCOMPLETE', 24900000.00, 'SEED-PAY-1018I', 'Khách hàng chưa hoàn tất xác nhận thanh toán QR.', '2026-12-04 18:21:00', '2026-12-04 18:22:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40048, 1016, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Đà Nẵng', NULL, 6, '2026-10-12 10:00:00'),
(40049, 1016, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Đà Nẵng', NULL, 6, '2026-10-12 15:20:00'),
(40050, 1016, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Đà Nẵng', 'MW-2026-101601', 6, '2026-10-13 09:00:00'),
(40051, 1016, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Liên Chiểu', 'MW-2026-101601', 6, '2026-10-14 10:15:00'),
(40052, 1016, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận Liên Chiểu, Đà Nẵng', 'MW-2026-101601', 6, '2026-10-15 08:45:00'),
(40053, 1016, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-101601', 105, '2026-10-15 14:30:00'),

(40054, 1017, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Hà Nội', NULL, 5, '2026-12-01 16:30:00'),
(40055, 1017, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Hà Nội', NULL, 5, '2026-12-02 09:15:00'),
(40056, 1017, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Hà Nội', 'MW-2026-101701', 5, '2026-12-02 14:00:00')
ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));

COMMIT;

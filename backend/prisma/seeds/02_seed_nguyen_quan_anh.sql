-- 02: Tạo tài khoản Nguyễn Quân Anh (username: nguyenquananh) và 5 đơn hàng đa trạng thái / đa kho.

BEGIN;

INSERT INTO "users" (
    "id", "username", "email", "email_verified_at", "password_hash",
    "full_name", "role", "assigned_warehouse_id", "is_active",
    "login_count", "has_spun_welcome_wheel", "created_at", "updated_at"
) VALUES (
    102,
    'nguyenquananh',
    'nguyenquananh@example.com',
    '2026-09-05 08:30:00',
    '$2b$10$OMDuE8ziwEce0cDYyhHf6uMcDgeNjAKd3ZVPaQfFqsQxCyYAieiTu',
    'Nguyễn Quân Anh',
    'CUSTOMER',
    NULL,
    true,
    14,
    true,
    '2026-09-05 08:30:00',
    '2026-12-04 09:35:00'
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
) VALUES
(
    1003, 102, 1, 'Completed',
    'WELCOME10NQA', 3018000.00, 27162000.00,
    'Nguyễn Quân Anh', '0912345601', 'TP. Hồ Chí Minh',
    '19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7', 'Giao trước 17h',
    2, '2026-09-08 09:20:00', '2026-09-11 16:00:00', '2026-09-08 09:24:00', NULL
),
(
    1004, 102, 3, 'Completed',
    NULL, 0.00, 9570000.00,
    'Nguyễn Quân Anh', '0912345601', 'Đà Nẵng',
    '78 Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu', 'Liên hệ trước 15 phút',
    2, '2026-10-05 15:40:00', '2026-10-08 11:30:00', '2026-10-05 15:43:00', NULL
),
(
    1005, 102, 1, 'Processing',
    NULL, 0.00, 23480000.00,
    'Nguyễn Quân Anh', '0912345601', 'TP. Hồ Chí Minh',
    '215 Lý Thường Kiệt, Phường 15, Quận 11', NULL,
    1, '2026-11-29 11:10:00', '2026-12-03 08:40:00', '2026-11-29 11:12:00', NULL
),
(
    1006, 102, 2, 'Paid',
    NULL, 0.00, 6780000.00,
    'Nguyễn Quân Anh', '0912345601', 'Hà Nội',
    '102 Kim Mã, Phường Kim Mã, Quận Ba Đình', 'Gửi bảo vệ nếu vắng mặt',
    1, '2026-12-03 16:45:00', '2026-12-03 16:48:00', '2026-12-03 16:48:00', NULL
),
(
    1007, 102, 1, 'PendingPayment',
    NULL, 0.00, 2790000.00,
    'Nguyễn Quân Anh', '0912345601', 'TP. Hồ Chí Minh',
    '19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7', 'Chờ chuyển khoản lại',
    0, '2026-12-04 09:30:00', '2026-12-04 09:35:00', NULL, NULL
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10004, 1003, 5,  'Apple MacBook Air 13 M3', 27990000.00, 1, 27990000.00),
(10005, 1003, 30, 'Hub chuyển đổi HyperDrive USB-C 10-in-1 Dual 4K', 2190000.00, 1, 2190000.00),
(10006, 1004, 41, 'Tai nghe chụp tai chống ồn Sony WH-1000XM5', 7990000.00, 1, 7990000.00),
(10007, 1004, 2,  'Logitech G304', 790000.00, 2, 1580000.00),
(10008, 1005, 33, 'LG UltraGear 27GR95QE-B OLED 240Hz', 19990000.00, 1, 19990000.00),
(10009, 1005, 28, 'Chuột Gaming Razer DeathAdder V3 Pro', 3490000.00, 1, 3490000.00),
(10010, 1006, 27, 'Đế sạc không dây 3-in-1 Belkin MagSafe 15W', 3290000.00, 1, 3290000.00),
(10011, 1006, 47, 'Loa Bluetooth di động JBL Charge 5', 3490000.00, 1, 3490000.00),
(10012, 1007, 25, 'Bàn phím cơ Akko MOD007 PC Magnetic', 2790000.00, 1, 2790000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20004, 1003, 1, 5,  1, 'CONSUMED', '2026-09-08 09:35:00', '2026-09-08 09:20:00', NULL, '2026-09-08 09:24:00'),
(20005, 1003, 1, 30, 1, 'CONSUMED', '2026-09-08 09:35:00', '2026-09-08 09:20:00', NULL, '2026-09-08 09:24:00'),
(20006, 1004, 3, 41, 1, 'CONSUMED', '2026-10-05 15:55:00', '2026-10-05 15:40:00', NULL, '2026-10-05 15:43:00'),
(20007, 1004, 3, 2,  2, 'CONSUMED', '2026-10-05 15:55:00', '2026-10-05 15:40:00', NULL, '2026-10-05 15:43:00'),
(20008, 1005, 1, 33, 1, 'CONSUMED', '2026-11-29 11:25:00', '2026-11-29 11:10:00', NULL, '2026-11-29 11:12:00'),
(20009, 1005, 1, 28, 1, 'CONSUMED', '2026-11-29 11:25:00', '2026-11-29 11:10:00', NULL, '2026-11-29 11:12:00'),
(20010, 1006, 2, 27, 1, 'CONSUMED', '2026-12-03 17:00:00', '2026-12-03 16:45:00', NULL, '2026-12-03 16:48:00'),
(20011, 1006, 2, 47, 1, 'CONSUMED', '2026-12-03 17:00:00', '2026-12-03 16:45:00', NULL, '2026-12-03 16:48:00'),
(20012, 1007, 1, 25, 1, 'EXPIRED',  '2026-12-04 09:45:00', '2026-12-04 09:30:00', '2026-12-04 09:45:00', NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30003, 1003, 'SUCCEEDED', 27162000.00, 'SEED-PAY-1003', NULL, '2026-09-08 09:23:00', '2026-09-08 09:24:00'),
(30004, 1004, 'SUCCEEDED', 9570000.00,  'SEED-PAY-1004', NULL, '2026-10-05 15:42:00', '2026-10-05 15:43:00'),
(30005, 1005, 'SUCCEEDED', 23480000.00, 'SEED-PAY-1005', NULL, '2026-11-29 11:11:00', '2026-11-29 11:12:00'),
(30006, 1006, 'SUCCEEDED', 6780000.00,  'SEED-PAY-1006', NULL, '2026-12-03 16:47:00', '2026-12-03 16:48:00'),
(30007, 1007, 'FAILED',    2790000.00,  'SEED-PAY-1007F', 'Tài khoản ngân hàng không đủ số dư hoặc vượt hạn mức giao dịch.', '2026-12-04 09:34:00', '2026-12-04 09:35:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
) VALUES
(40007, 1003, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-08 10:00:00'),
(40008, 1003, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-09-08 14:15:00'),
(40009, 1003, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-100301', 2, '2026-09-09 09:00:00'),
(40010, 1003, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 7', 'MW-2026-100301', 2, '2026-09-10 10:30:00'),
(40011, 1003, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 7, TP. Hồ Chí Minh', 'MW-2026-100301', 2, '2026-09-11 08:20:00'),
(40012, 1003, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-100301', 102, '2026-09-11 16:00:00'),

(40013, 1004, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Đà Nẵng', NULL, 6, '2026-10-05 16:30:00'),
(40014, 1004, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Đà Nẵng', NULL, 6, '2026-10-06 08:45:00'),
(40015, 1004, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Đà Nẵng', 'MW-2026-100401', 6, '2026-10-06 15:00:00'),
(40016, 1004, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Trung tâm khai thác Đà Nẵng', 'MW-2026-100401', 6, '2026-10-07 09:10:00'),
(40017, 1004, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận Hải Châu, Đà Nẵng', 'MW-2026-100401', 6, '2026-10-08 08:15:00'),
(40018, 1004, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-100401', 102, '2026-10-08 11:30:00'),

(40019, 1005, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-11-29 14:00:00'),
(40020, 1005, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, '2026-11-30 09:30:00'),
(40021, 1005, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-100501', 2, '2026-12-01 10:15:00'),
(40022, 1005, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 11', 'MW-2026-100501', 2, '2026-12-02 15:20:00'),
(40023, 1005, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 11, TP. Hồ Chí Minh', 'MW-2026-100501', 2, '2026-12-03 08:40:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "vouchers" (
    "id", "code", "user_id", "discount_percent",
    "expires_at", "used_at", "used_order_id", "created_at"
) VALUES (
    101, 'WELCOME10NQA', 102, 10,
    '2026-12-31 23:59:59', '2026-09-08 09:20:00', 1003, '2026-09-05 09:00:00'
) ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));
SELECT setval(pg_get_serial_sequence('vouchers', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM vouchers), 1), 1));

COMMIT;

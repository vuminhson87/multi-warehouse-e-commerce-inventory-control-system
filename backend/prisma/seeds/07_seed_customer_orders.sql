-- 07: Bổ sung 5 đơn hàng lịch sử cho tài khoản customer hiện có (không sửa bảng users).

BEGIN;

INSERT INTO "orders" (
    "id", "customer_id", "fulfillment_warehouse_id", "status",
    "voucher_code", "discount_amount", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
)
SELECT
    v."id", u."id", v."fulfillment_warehouse_id", v."status"::"OrderStatus",
    NULL, 0.00, v."total_amount",
    v."shipping_full_name", v."shipping_phone", v."shipping_province",
    v."shipping_address_line", v."shipping_note",
    v."version", v."created_at", v."updated_at", v."paid_at", v."cancelled_at"
FROM "users" u
CROSS JOIN (
    VALUES
    (
        1021, 1, 'Completed', 17570000.00,
        'Khách hàng Demo', '0909000111', 'TP. Hồ Chí Minh',
        '19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7', 'Giao giờ hành chính',
        2, TIMESTAMP '2026-09-20 11:00:00', TIMESTAMP '2026-09-23 16:15:00', TIMESTAMP '2026-09-20 11:03:00', NULL::timestamp
    ),
    (
        1022, 2, 'Completed', 32880000.00,
        'Khách hàng Demo', '0909000111', 'Hà Nội',
        '25 Hàng Bài, Phường Hàng Bài, Quận Hoàn Kiếm', NULL,
        2, TIMESTAMP '2026-10-26 16:25:00', TIMESTAMP '2026-10-29 11:50:00', TIMESTAMP '2026-10-26 16:28:00', NULL::timestamp
    ),
    (
        1023, 1, 'Processing', 28480000.00,
        'Khách hàng Demo', '0909000111', 'TP. Hồ Chí Minh',
        '19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7', 'Gọi trước khi tới',
        1, TIMESTAMP '2026-11-30 14:00:00', TIMESTAMP '2026-12-04 08:20:00', TIMESTAMP '2026-11-30 14:04:00', NULL::timestamp
    ),
    (
        1024, 1, 'Paid', 27480000.00,
        'Khách hàng Demo', '0909000111', 'Đồng Nai',
        '95 Phạm Văn Thuận, Phường Tân Tiến, TP. Biên Hòa', NULL,
        1, TIMESTAMP '2026-12-03 19:15:00', TIMESTAMP '2026-12-03 19:18:00', TIMESTAMP '2026-12-03 19:18:00', NULL::timestamp
    ),
    (
        1025, 3, 'Cancelled', 36990000.00,
        'Khách hàng Demo', '0909000111', 'Đà Nẵng',
        '110 Trần Phú, Phường Hải Châu 1, Quận Hải Châu', 'Thay đổi nhu cầu sử dụng',
        2, TIMESTAMP '2026-11-15 08:40:00', TIMESTAMP '2026-11-15 09:30:00', TIMESTAMP '2026-11-15 08:42:00', TIMESTAMP '2026-11-15 09:30:00'
    )
) AS v(
    "id", "fulfillment_warehouse_id", "status", "total_amount",
    "shipping_full_name", "shipping_phone", "shipping_province",
    "shipping_address_line", "shipping_note",
    "version", "created_at", "updated_at", "paid_at", "cancelled_at"
)
WHERE u."username" = 'customer'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_items" (
    "id", "order_id", "product_id", "product_name_snapshot",
    "unit_price_snapshot", "quantity", "line_total"
) VALUES
(10038, 1021, 1,  'Laptop Dell Inspiron 15', 15990000.00, 1, 15990000.00),
(10039, 1021, 2,  'Logitech G304', 790000.00, 2, 1580000.00),
(10040, 1022, 51, 'ASUS Zenbook 14 OLED UX3405', 28990000.00, 1, 28990000.00),
(10041, 1022, 49, 'Tai nghe Gaming không dây HyperX Cloud III', 3890000.00, 1, 3890000.00),
(10042, 1023, 52, 'Lenovo Yoga Slim 7i Pro OLED', 27490000.00, 1, 27490000.00),
(10043, 1023, 26, 'Củ sạc nhanh Anker GaNPrime 65W 3 cổng', 990000.00, 1, 990000.00),
(10044, 1024, 54, 'HP Pavilion Plus 14 OLED', 23990000.00, 1, 23990000.00),
(10045, 1024, 47, 'Loa Bluetooth di động JBL Charge 5', 3490000.00, 1, 3490000.00),
(10046, 1025, 53, 'Acer Predator Helios Neo 16', 36990000.00, 1, 36990000.00)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "stock_reservations" (
    "id", "order_id", "warehouse_id", "product_id", "quantity",
    "status", "expires_at", "created_at", "released_at", "consumed_at"
) VALUES
(20038, 1021, 1, 1,  1, 'CONSUMED', '2026-09-20 11:15:00', '2026-09-20 11:00:00', NULL, '2026-09-20 11:03:00'),
(20039, 1021, 1, 2,  2, 'CONSUMED', '2026-09-20 11:15:00', '2026-09-20 11:00:00', NULL, '2026-09-20 11:03:00'),
(20040, 1022, 2, 51, 1, 'CONSUMED', '2026-10-26 16:40:00', '2026-10-26 16:25:00', NULL, '2026-10-26 16:28:00'),
(20041, 1022, 2, 49, 1, 'CONSUMED', '2026-10-26 16:40:00', '2026-10-26 16:25:00', NULL, '2026-10-26 16:28:00'),
(20042, 1023, 1, 52, 1, 'CONSUMED', '2026-11-30 14:15:00', '2026-11-30 14:00:00', NULL, '2026-11-30 14:04:00'),
(20043, 1023, 1, 26, 1, 'CONSUMED', '2026-11-30 14:15:00', '2026-11-30 14:00:00', NULL, '2026-11-30 14:04:00'),
(20044, 1024, 1, 54, 1, 'CONSUMED', '2026-12-03 19:30:00', '2026-12-03 19:15:00', NULL, '2026-12-03 19:18:00'),
(20045, 1024, 1, 47, 1, 'CONSUMED', '2026-12-03 19:30:00', '2026-12-03 19:15:00', NULL, '2026-12-03 19:18:00'),
(20046, 1025, 3, 53, 1, 'CONSUMED', '2026-11-15 08:55:00', '2026-11-15 08:40:00', NULL, '2026-11-15 08:42:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "payment_attempts" (
    "id", "order_id", "status", "amount", "gateway_ref",
    "failure_reason", "created_at", "completed_at"
) VALUES
(30020, 1021, 'SUCCEEDED', 17570000.00, 'SEED-PAY-1021', NULL, '2026-09-20 11:02:00', '2026-09-20 11:03:00'),
(30021, 1022, 'SUCCEEDED', 32880000.00, 'SEED-PAY-1022', NULL, '2026-10-26 16:27:00', '2026-10-26 16:28:00'),
(30022, 1023, 'SUCCEEDED', 28480000.00, 'SEED-PAY-1023', NULL, '2026-11-30 14:03:00', '2026-11-30 14:04:00'),
(30023, 1024, 'SUCCEEDED', 27480000.00, 'SEED-PAY-1024', NULL, '2026-12-03 19:17:00', '2026-12-03 19:18:00'),
(30024, 1025, 'SUCCEEDED', 36990000.00, 'SEED-PAY-1025', NULL, '2026-11-15 08:41:00', '2026-11-15 08:42:00')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "order_tracking_events" (
    "id", "order_id", "stage", "note", "location",
    "tracking_code", "actor_user_id", "created_at"
)
SELECT
    ev."id", ev."order_id", ev."stage"::"DeliveryStage", ev."note", ev."location",
    ev."tracking_code", ev."actor_user_id", ev."created_at"
FROM (
    VALUES
    (40063, 1021, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, TIMESTAMP '2026-09-20 11:45:00'),
    (40064, 1021, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, TIMESTAMP '2026-09-20 15:30:00'),
    (40065, 1021, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-102101', 2, TIMESTAMP '2026-09-21 09:00:00'),
    (40066, 1021, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 7', 'MW-2026-102101', 2, TIMESTAMP '2026-09-22 10:20:00'),
    (40067, 1021, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 7, TP. Hồ Chí Minh', 'MW-2026-102101', 2, TIMESTAMP '2026-09-23 08:30:00'),
    (40068, 1021, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-102101', (SELECT "id" FROM "users" WHERE "username" = 'customer'), TIMESTAMP '2026-09-23 16:15:00'),

    (40069, 1022, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho Hà Nội', NULL, 5, TIMESTAMP '2026-10-26 17:15:00'),
    (40070, 1022, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho Hà Nội', NULL, 5, TIMESTAMP '2026-10-27 09:10:00'),
    (40071, 1022, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho Hà Nội', 'MW-2026-102201', 5, TIMESTAMP '2026-10-27 14:40:00'),
    (40072, 1022, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Hoàn Kiếm', 'MW-2026-102201', 5, TIMESTAMP '2026-10-28 09:30:00'),
    (40073, 1022, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận Hoàn Kiếm, Hà Nội', 'MW-2026-102201', 5, TIMESTAMP '2026-10-29 08:20:00'),
    (40074, 1022, 'DELIVERED', 'Khách hàng đã xác nhận nhận hàng.', NULL, 'MW-2026-102201', (SELECT "id" FROM "users" WHERE "username" = 'customer'), TIMESTAMP '2026-10-29 11:50:00'),

    (40075, 1023, 'PROCESSING_STARTED', 'Kho đã tiếp nhận đơn và bắt đầu chuẩn bị hàng.', 'Kho TP. Hồ Chí Minh', NULL, 2, TIMESTAMP '2026-11-30 15:20:00'),
    (40076, 1023, 'PACKED', 'Đơn hàng đã được đóng gói xong tại kho.', 'Kho TP. Hồ Chí Minh', NULL, 2, TIMESTAMP '2026-12-01 09:40:00'),
    (40077, 1023, 'HANDED_TO_CARRIER', 'Đơn hàng đã bàn giao cho đơn vị vận chuyển.', 'Kho TP. Hồ Chí Minh', 'MW-2026-102301', 2, TIMESTAMP '2026-12-02 08:30:00'),
    (40078, 1023, 'IN_TRANSIT', 'Đơn hàng đang được vận chuyển.', 'Bưu cục Quận 7', 'MW-2026-102301', 2, TIMESTAMP '2026-12-03 10:15:00'),
    (40079, 1023, 'OUT_FOR_DELIVERY', 'Đơn hàng đang trên đường giao đến khách hàng.', 'Quận 7, TP. Hồ Chí Minh', 'MW-2026-102301', 2, TIMESTAMP '2026-12-04 08:20:00')
) AS ev("id", "order_id", "stage", "note", "location", "tracking_code", "actor_user_id", "created_at")
ON CONFLICT ("id") DO NOTHING;

SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));

COMMIT;

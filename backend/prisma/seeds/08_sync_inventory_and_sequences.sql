-- 08: Đồng bộ tồn kho (inventories), thẻ kho (inventory_movements),
-- cảnh báo tồn thấp (low_stock_alerts) và sequence cho các đơn hàng seed (id 1001..1099).
-- Chạy an toàn nhiều lần (idempotent): chỉ xử lý các đơn chưa có dòng trong inventory_movements.

BEGIN;

DO $$
DECLARE
    v_order RECORD;
    v_item RECORD;
    v_on_hand INTEGER;
    v_reserved INTEGER;
BEGIN
    FOR v_order IN
        SELECT
            o."id",
            o."customer_id",
            o."fulfillment_warehouse_id",
            o."status",
            o."created_at",
            o."paid_at",
            o."cancelled_at"
        FROM "orders" o
        WHERE o."id" BETWEEN 1001 AND 1099
          AND NOT EXISTS (
              SELECT 1 FROM "inventory_movements" m WHERE m."order_id" = o."id"
          )
        ORDER BY o."created_at" ASC, o."id" ASC
    LOOP
        FOR v_item IN
            SELECT oi."product_id", oi."quantity"
            FROM "order_items" oi
            WHERE oi."order_id" = v_order."id"
            ORDER BY oi."product_id" ASC
        LOOP
            SELECT i."on_hand", i."reserved"
            INTO v_on_hand, v_reserved
            FROM "inventories" i
            WHERE i."warehouse_id" = v_order."fulfillment_warehouse_id"
              AND i."product_id" = v_item."product_id"
            FOR UPDATE;

            IF NOT FOUND THEN
                RAISE EXCEPTION 'Không tìm thấy dòng tồn kho cho warehouse_id=%, product_id=%',
                    v_order."fulfillment_warehouse_id", v_item."product_id";
            END IF;

            IF (v_on_hand - v_reserved) < v_item."quantity" THEN
                RAISE EXCEPTION 'Tồn kho không đủ cho order_id=%, warehouse_id=%, product_id=% (available=%, qty=%)',
                    v_order."id", v_order."fulfillment_warehouse_id", v_item."product_id",
                    (v_on_hand - v_reserved), v_item."quantity";
            END IF;

            -- 1. Ghi nhận bước giữ hàng khi tạo đơn (RESERVE)
            INSERT INTO "inventory_movements" (
                "warehouse_id", "product_id", "type", "quantity",
                "on_hand_after", "reserved_after", "order_id",
                "actor_user_id", "note", "created_at"
            ) VALUES (
                v_order."fulfillment_warehouse_id",
                v_item."product_id",
                'RESERVE',
                v_item."quantity",
                v_on_hand,
                v_reserved + v_item."quantity",
                v_order."id",
                v_order."customer_id",
                NULL,
                v_order."created_at"
            );

            IF v_order."status" IN ('Paid', 'Processing', 'Completed') THEN
                -- 2a. Thanh toán thành công: trừ tồn kho thực (CONSUME)
                v_on_hand := v_on_hand - v_item."quantity";

                UPDATE "inventories"
                SET "on_hand" = v_on_hand,
                    "version" = "version" + 1,
                    "updated_at" = COALESCE(v_order."paid_at", v_order."created_at")
                WHERE "warehouse_id" = v_order."fulfillment_warehouse_id"
                  AND "product_id" = v_item."product_id";

                INSERT INTO "inventory_movements" (
                    "warehouse_id", "product_id", "type", "quantity",
                    "on_hand_after", "reserved_after", "order_id",
                    "actor_user_id", "note", "created_at"
                ) VALUES (
                    v_order."fulfillment_warehouse_id",
                    v_item."product_id",
                    'CONSUME',
                    v_item."quantity",
                    v_on_hand,
                    v_reserved,
                    v_order."id",
                    v_order."customer_id",
                    NULL,
                    COALESCE(v_order."paid_at", v_order."created_at")
                );

            ELSIF v_order."status" = 'Cancelled' AND v_order."paid_at" IS NOT NULL THEN
                -- 2b. Đơn đã thanh toán rồi mới hủy: ghi nhận CONSUME rồi RESTORE hoàn kho
                INSERT INTO "inventory_movements" (
                    "warehouse_id", "product_id", "type", "quantity",
                    "on_hand_after", "reserved_after", "order_id",
                    "actor_user_id", "note", "created_at"
                ) VALUES (
                    v_order."fulfillment_warehouse_id",
                    v_item."product_id",
                    'CONSUME',
                    v_item."quantity",
                    v_on_hand - v_item."quantity",
                    v_reserved,
                    v_order."id",
                    v_order."customer_id",
                    NULL,
                    v_order."paid_at"
                );

                INSERT INTO "inventory_movements" (
                    "warehouse_id", "product_id", "type", "quantity",
                    "on_hand_after", "reserved_after", "order_id",
                    "actor_user_id", "note", "created_at"
                ) VALUES (
                    v_order."fulfillment_warehouse_id",
                    v_item."product_id",
                    'RESTORE',
                    v_item."quantity",
                    v_on_hand,
                    v_reserved,
                    v_order."id",
                    v_order."customer_id",
                    'Hủy đơn đã thanh toán',
                    COALESCE(v_order."cancelled_at", v_order."paid_at")
                );

            ELSE
                -- 2c. Đơn PendingPayment hết hạn giữ hàng hoặc Cancelled trước thanh toán: RELEASE
                INSERT INTO "inventory_movements" (
                    "warehouse_id", "product_id", "type", "quantity",
                    "on_hand_after", "reserved_after", "order_id",
                    "actor_user_id", "note", "created_at"
                ) VALUES (
                    v_order."fulfillment_warehouse_id",
                    v_item."product_id",
                    'RELEASE',
                    v_item."quantity",
                    v_on_hand,
                    v_reserved,
                    v_order."id",
                    v_order."customer_id",
                    CASE
                        WHEN v_order."status" = 'Cancelled' THEN 'Hủy đơn chờ thanh toán'
                        ELSE 'Hết hạn giữ hàng 15 phút'
                    END,
                    COALESCE(v_order."cancelled_at", v_order."created_at" + INTERVAL '15 minutes')
                );
            END IF;
        END LOOP;
    END LOOP;
END $$;

-- Đồng bộ cảnh báo tồn kho thấp nếu sau khi trừ tồn có mặt hàng chạm ngưỡng
INSERT INTO "low_stock_alerts" (
    "warehouse_id", "product_id", "available_at_trigger",
    "threshold", "status", "created_at", "resolved_at"
)
SELECT
    i."warehouse_id",
    i."product_id",
    (i."on_hand" - i."reserved"),
    i."low_stock_threshold",
    'OPEN',
    NOW(),
    NULL
FROM "inventories" i
WHERE (i."on_hand" - i."reserved") <= i."low_stock_threshold"
  AND NOT EXISTS (
      SELECT 1
      FROM "low_stock_alerts" a
      WHERE a."warehouse_id" = i."warehouse_id"
        AND a."product_id" = i."product_id"
        AND a."status" = 'OPEN'
  );

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM users), 1), 1));
SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM orders), 1), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_items), 1), 1));
SELECT setval(pg_get_serial_sequence('stock_reservations', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM stock_reservations), 1), 1));
SELECT setval(pg_get_serial_sequence('payment_attempts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM payment_attempts), 1), 1));
SELECT setval(pg_get_serial_sequence('order_tracking_events', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM order_tracking_events), 1), 1));
SELECT setval(pg_get_serial_sequence('vouchers', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM vouchers), 1), 1));
SELECT setval(pg_get_serial_sequence('inventory_movements', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM inventory_movements), 1), 1));
SELECT setval(pg_get_serial_sequence('low_stock_alerts', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM low_stock_alerts), 1), 1));

COMMIT;

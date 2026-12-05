# M4 – Phạm Đức Thiện: triển khai và bằng chứng kiểm thử

Ngày chạy: 29/10/2026. Phạm vi theo tài liệu bàn giao: unit/integration/load, P95, nghiệp vụ, phân quyền, responsiveness và độ ổn định.

## Kết quả thực chạy
- 73 unit test đạt (6 file; bao gồm payment-ownership.test.js và storage.test.js hiện tại).
- 15 acceptance test mới chạy trực tiếp PostgreSQL và HTTP đạt.
- 11 integration test cũ chạy qua backend riêng cổng 3301 đạt. Runner tạo dữ liệu trước khi chạy, không phụ thuộc thứ tự hai suite.
- Load: 30 customer khác nhau, 120 sản phẩm, 3 kho, stock giới hạn 10. Tạo đúng 10 đơn, 20 yêu cầu bị từ chối hợp lệ; thanh toán 10 đơn rồi onHand=0, reserved=0, không có vi phạm đối soát reservation.
- P95 HTTP reservation của lần chạy hoàn chỉnh: 2924 ms, dưới 5000 ms. Chỉ đo POST tạo đơn, không tính mock payment. Đây là burst 30 request, chưa phải bằng chứng tải duy trì dài hạn.
- Chrome 156.0.8078.48 và Edge 156.0.4314.50: giỏ hàng thêm/tăng/giảm/tổng tiền/lưu sau reload/xóa đạt. Catalog/detail/cart/login tại 375px không tràn ngang, không có pageerror. Chỉ xác minh phiên bản cài sẵn; chưa xác minh hai phiên bản mới nhất của từng browser.
- Backup database test và restore sang multi_warehouse_m4_restore: fingerprint sản phẩm/đơn/tồn kho/reservation/payment trùng khớp. Không restore vào database demo.
- Build giao diện đã đạt trước đợt này; kiểm tra lại lint và unit sau bổ sung công cụ.
- Soak 8 giờ đã bắt đầu lúc khoảng 21:42 ngày 29/10/2026 (giờ Việt Nam), đang chạy. Chưa đánh dấu đạt; cần giữ máy, Docker và backend hoạt động. Báo cáo cập nhật mỗi 30 giây, không có maintenance exclusion. Tỷ lệ probe thành công là phép ước lượng độ sẵn sàng, không phải phép đo uptime liên tục.

## Test mới trên DB thật
T03 không split giỏ qua hai kho; T04 reserve trước payment và giá từ DB; T05/T19 payment replay không double consume, cancel replay không double restore; T06 FAILED/INCOMPLETE release rồi retry; T07 retry khi hàng đã bị giữ hết; T13 HTTP 401/403/404 và role lấy từ DB; T14 cancel pending; T16 từ chối cancel Processing/Completed/Cancelled; T17 snapshot lịch sử khi đổi tên/giá/ngừng bán; T18 rollback reserve và rollback cancel khi trigger DB cố ý gây lỗi; T12 cảnh báo tại ngưỡng và resolve sau restock; T08/T21 tải đồng thời và đối soát DB.

## Chạy lại
Tại backend, bật PostgreSQL bằng Docker. Tạo DB một lần nếu chưa có:

```powershell
docker exec mw-postgres createdb -U mw_user multi_warehouse_m4_test
$env:DATABASE_URL='postgresql://mw_user:mw_password@localhost:5432/multi_warehouse_m4_test?schema=public&connection_limit=40'
npm.cmd run db:deploy
Remove-Item Env:DATABASE_URL
```

Các lệnh độc lập; không chạy hai bộ M4 DB đồng thời vì chúng reset cùng database test:

```powershell
npm.cmd test -- --run tests/unit
npm.cmd run test:acceptance
npm.cmd run test:api
npm.cmd run test:restore
```

- test:acceptance reset database multi_warehouse_m4_test, tạo fixture, mở HTTP server cổng tự chọn và đóng sau khi xong.
- test:api reset chính database test đó, seed, tạo đơn mẫu, chạy server cổng 3301 và đóng sau khi xong. Nếu cổng bị chiếm cần giải phóng trước.
- test:restore cần docker trong PATH; chỉ đọc database M4, restore database multi_warehouse_m4_restore.
- test browser: bật frontend ở http://127.0.0.1:5173 tại cửa sổ khác, chạy `npm.cmd run test:browser`. Cần Chrome và Edge đã cài. Test mở browser profile riêng, không sửa giỏ thật của người dùng.
- soak: giữ backend ở localhost:3001, chạy `npm.cmd run test:soak` (mặc định 28800 giây); có thể chọn SOAK_API_URL, SOAK_DURATION_SECONDS, SOAK_INTERVAL_SECONDS. Lần chạy ngắn không được tính đạt tiêu chí 8 giờ.
- UI load: `npm.cmd run test:ui:load` dùng 30 phiên Chrome và 120 sản phẩm thử; đây là bài nặng, nên chạy riêng khi không chạy build/lint song song. Ghi latest-ui-load-result.json và trả lỗi nếu vượt ngưỡng. Không thay thế P95 API catalog còn thiếu.
- Các kết quả JSON/ảnh/SQL nằm ở backend/tests/reports. Snapshot backup chỉ phục vụ dữ liệu thử.

## Cập nhật trạng thái mới nhất (sau đợt nghiệm thu ngày 29/10/2026)
- **Đã hoàn tất tích hợp toàn bộ API còn thiếu trước đây:** `app.js` đã mount đầy đủ `/api/products`, `/api/admin/products`, `/api/inventory` (restock, threshold, adjust, movements, alerts, summary), `/api/admin/orders`, `/api/admin/audit-logs`, `/api/admin/users`, `/api/admin/warehouse-managers`, `/api/wishlist`, `/api/wheel`, `/api/chat`, `/api/contact`, `/api/featured-products`. Frontend đã gỡ hoàn toàn dữ liệu mock local và đọc trực tiếp từ PostgreSQL/Redis qua API.
- **Bộ Unit Test hiện tại:** **34 file / 230 test đạt** (tăng từ 6 file / 73 test ở đợt đầu, gồm cả bộ test ranh giới kiến trúc Controller–Service–Repository và bộ lọc tồn kho).
- **Load test checkout mới nhất (`latest-load-result.json`, ngày 12/11/2026):** 30 VUs, 120 sản phẩm, 3 kho, stock giới hạn 10 → tạo đúng 10 đơn, từ chối 20 đơn, **0 invariant violations**, `reservationHttpP95Ms = 718.09 ms` (đạt ngưỡng `<= 5000 ms`).
- **Điểm tồn đọng môi trường:**
  - Soak test 8 giờ (`latest-soak-result.json`) mới chạy được ~4.953 giây (~1,37 giờ, `sampledAvailability = 1.0`, `fullEightHourRun = false`); cần chạy đủ 8 giờ liên tục nếu nghiệm thu đầy đủ `NFR-REL-06`.
  - HTTPS/TLS (`NFR-SEC-01/02`) chưa cấu hình chứng chỉ trên localhost; đã ghi hướng dẫn triển khai reverse proxy TLS 1.3 trong `README.md`.

## Ghi nhận lịch sử đợt chạy đầu (29/10/2026 — tham chiếu)
- T09/T10/T11 và T01/T17 ở thời điểm 29/10/2026 chưa mount API; hiện đã hoàn tất tích hợp và kiểm thử (xem thêm `docs/system-flow-test-matrix.md`).
- P95 UI với 30 phiên Chrome/120 sản phẩm localStorage ở đợt đầu: tìm kiếm 3010 ms, cập nhật giỏ 966 ms (độ trễ chạy song song trên máy local).

Không thay đổi nghiệp vụ để làm test xanh; không tính test mock là bằng chứng transaction/concurrency PostgreSQL.

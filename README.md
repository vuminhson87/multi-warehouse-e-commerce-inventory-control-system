# Multi-Warehouse E-Commerce & Inventory Control System

Hệ thống thương mại điện tử tích hợp quản lý tồn kho đa kho (**Multi-Warehouse E-Commerce & Inventory Control System**), xây dựng cho đồ án cuối kỳ môn Công nghệ phần mềm.

---

## 1. Kiến trúc & Công nghệ

- **Kiến trúc tổng thể:** Client–Server, 3-Tier, Modular Monolith (Backend chia theo module nghiệp vụ).
- **Frontend:** React 19, Vite, JavaScript, React Router, React Context, CSS thuần.
- **Backend:** Node.js, Express 5, RESTful API (JSON), JWT (`HS256`), `bcrypt`.
- **Dữ liệu & Cache:** PostgreSQL 16 + Prisma ORM (Single Source of Truth), Redis 7 (cache-aside cho đọc catalog và tổng hợp tồn kho).
- **Kiểm thử:** Vitest, Playwright, k6, script kiểm thử chấp nhận (Acceptance DB/HTTP) và backup/restore.

---

## 2. Chức năng đã triển khai

### 2.1. Phạm vi cốt lõi theo SRS (`UC01–UC11`)
- **UC01 – Xác thực & Phân quyền:** Đăng nhập JWT + `bcrypt`, phân quyền server-side cho 3 vai trò (`CUSTOMER`, `WAREHOUSE_MANAGER`, `ADMIN`) và ràng buộc kho phụ trách (`assignedWarehouseId`).
- **UC02 – Danh mục sản phẩm:** Duyệt, tìm kiếm theo tên/danh mục, xem chi tiết và trạng thái tồn khả dụng; ẩn sản phẩm ngừng kinh doanh.
- **UC03 – Giỏ hàng:** Thêm, tăng/giảm, xóa sản phẩm, đồng bộ tồn thực tế theo kho từ API, tính lại tạm tính tự động.
- **UC04 – Đặt hàng & Thanh toán giả lập:** Single-Warehouse Fulfillment (chọn 1 kho đủ toàn bộ đơn, không split), chống oversell 3 lớp (`SELECT ... FOR UPDATE` + conditional `UPDATE` + `CHECK` constraints PostgreSQL), Idempotency Key chống gửi trùng, Mock Payment chạy ngoài DB lock, job nền tự động thu hồi reservation hết hạn.
- **UC05 – Theo dõi tồn kho đa kho:** Warehouse Manager xem tồn kho của tất cả kho và tổng hợp toàn hệ thống (`available = onHand - reserved`).
- **UC06 – Cảnh báo tồn kho thấp:** Thiết lập ngưỡng theo `(kho, sản phẩm)` tại kho phụ trách; tự động mở cảnh báo khi `available <= threshold` và tự đóng khi vượt ngưỡng.
- **UC07 – Quản lý sản phẩm (Admin):** Thêm, sửa, upload ảnh, ngừng kinh doanh (soft-discontinue, giữ nguyên snapshot lịch sử đơn) và mở bán lại.
- **UC08 – Nhập bổ sung hàng:** Manager nhập thêm hàng và kiểm kê điều chỉnh (`ADJUST`) tại đúng kho được phân công.
- **UC09 & UC10 – Theo dõi & Lịch sử đơn hàng:** Xem danh sách có lọc trạng thái/phân trang, xem chi tiết đơn thuộc sở hữu của mình.
- **UC11 – Hủy đơn hàng:** Hủy `PendingPayment` (giải phóng reservation) hoặc `Paid` (hoàn `onHand` đúng kho xử lý) trong cùng transaction; từ chối hủy `Processing`/`Completed`/`Cancelled`.

### 2.2. Tính năng mở rộng (ngoài phạm vi tối thiểu của SRS)
- Hoàn thiện vòng đời đơn `Paid → Processing` (Admin/Manager) → `Completed` (Customer xác nhận nhận hàng) kèm timeline giao vận 6 chặng (`OrderTrackingEvent`).
- Nhật ký biến động tồn kho (`InventoryMovement` / thẻ kho) và nhật ký thao tác quản trị (`AdminAuditLog`).
- Quản lý tài khoản người dùng & phân công quản lý kho.
- Đăng ký tài khoản kèm xác thực Gmail OTP, tự cập nhật hồ sơ & đổi mật khẩu.
- Wishlist đồng bộ PostgreSQL, Vòng quay may mắn & Voucher giảm giá (tự hoàn voucher khi hủy đơn), Chat hỗ trợ theo từng kho, Banner nổi bật trang chủ.

---

## 3. Yêu cầu môi trường

- **Node.js** `>= 20` và **npm**
- **Docker Desktop** (để chạy PostgreSQL 16 và Redis 7)

---

## 4. Hướng dẫn cài đặt & chạy cục bộ

### Bước 1: Khởi chạy PostgreSQL và Redis bằng Docker
```powershell
cd backend
docker compose up -d
```
Kiểm tra container ở trạng thái `healthy`:
```powershell
docker compose ps
```

### Bước 2: Cấu hình biến môi trường

1. Tạo file `backend/.env` từ mẫu:
```powershell
copy backend\.env.example backend\.env
```
Mở `backend/.env` và điền `JWT_SECRET` (chuỗi ngẫu nhiên đủ mạnh). Các biến `SMTP_*` có thể để trống khi dev (OTP sẽ tự động in ra terminal backend).

2. Tạo file `.env.local` ở thư mục gốc dự án cho Frontend:
```env
VITE_API_URL=http://127.0.0.1:3001
```

### Bước 3: Cài đặt thư viện, migrate và seed dữ liệu
```powershell
# Cài dependencies cho Backend
cd backend
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:deploy
npm.cmd run db:seed

# Cài dependencies cho Frontend (tại thư mục gốc)
cd ..
npm.cmd install
```
Lệnh `db:seed` tạo sẵn **3 kho**, **6 tài khoản demo**, **120 sản phẩm** và **360 dòng tồn kho**.

### Bước 4: Khởi chạy ứng dụng
Mở 2 cửa sổ terminal:

```powershell
# Terminal 1 - Backend (http://localhost:3001)
cd backend
npm.cmd run dev
```

```powershell
# Terminal 2 - Frontend (http://localhost:5173)
npm.cmd run dev
```

Kiểm tra nhanh trạng thái Backend tại: `http://127.0.0.1:3001/api/health`

---

## 5. Tài khoản demo

Mật khẩu mặc định của tất cả tài khoản seed là `123456` (đã hash bằng `bcrypt` trong PostgreSQL):

| Vai trò | Username | Phạm vi |
|---|---|---|
| Customer | `customer`, `customer2` | Mua sắm, đặt hàng, theo dõi & hủy đơn của mình |
| Warehouse Manager | `warehouse` (Kho 1), `warehouse2` (Kho 2), `warehouse3` (Kho 3) | Xem tất cả kho; nhập hàng, kiểm kê, đặt ngưỡng & xem cảnh báo kho mình |
| Administrator | `admin` | Quản lý sản phẩm, xử lý đơn, quản lý tài khoản, phân công kho, audit log |

---

## 6. Kiểm thử & Chất lượng mã nguồn

Tại **thư mục gốc**:
```powershell
npm.cmd run lint       # Kiểm tra ESLint toàn dự án (Frontend + Backend)
npm.cmd run build      # Build production Frontend (Vite)
```

Tại thư mục **`backend/`**:
```powershell
npm.cmd test -- --run tests/unit          # Chạy bộ Unit Tests (34 files / 230 tests)
npm.cmd run test:acceptance               # Kiểm thử Acceptance với PostgreSQL & HTTP thật
npm.cmd run test:api                      # Kiểm thử Integration API
npm.cmd run test:restore                  # Kiểm thử Backup & Restore PostgreSQL
npm.cmd run test:data:ui                  # Kiểm thử E2E Playwright (nghiệp vụ + responsive 375px)
npm.cmd run test:ui:order-confirmation    # Kiểm thử UI xác nhận nhận hàng
npm.cmd run test:load:k6                  # Kiểm thử tải checkout đồng thời (k6)
npm.cmd run test:soak                     # Kiểm thử độ ổn định dài hạn (Soak test)
```

Backup & restore thủ công cơ sở dữ liệu:
```powershell
cd backend
npm.cmd run db:backup
npm.cmd run db:restore
```

---

## 7. Lưu ý triển khai Production & HTTPS/TLS (`NFR-SEC-01/02`)

- Trong môi trường phát triển cục bộ, ứng dụng chạy qua HTTP (`localhost:5173` và `localhost:3001`).
- Khi triển khai thực tế, đặt Backend và bản build tĩnh Frontend (`dist/`) phía sau reverse proxy hỗ trợ **TLS 1.3** (như Nginx hoặc Caddy), đặt `DEMO_MODE=false`, `WHEEL_UNLIMITED_DEMO=false`, cấu hình `CORS_ORIGIN` theo domain thật và dùng `JWT_SECRET` bảo mật.

---

## 8. Tài liệu tham khảo trong `docs/`

- [Tổng quan SRS & Bàn giao chuẩn hóa](docs/Tong_Quan_De_Tai_AI_Handoff.md)
- [Đặc tả Kiến trúc Hệ thống](docs/Kien_Truc_He_Thong.md)
- [Thiết kế Cơ sở dữ liệu](docs/database-design.md)
- [Luồng xử lý đơn hàng & Xác nhận nhận hàng](docs/admin-order-processing.md)
- [Ma trận kiểm thử luồng hệ thống](docs/system-flow-test-matrix.md)
- [Báo cáo kiểm thử & Bằng chứng NFR](docs/testing-report.md)

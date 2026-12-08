# ![Hệ thống Thương mại điện tử và Quản lý tồn kho đa kho – Multi-Warehouse E-Commerce & Inventory Control System]

| Nhóm | Họ và tên | MSSV | Vai trò | Tài khoản GitHub |
| :--: | --- | --- | --- | --- |
| 1 | Vũ Minh Sơn | 52400089 | Nhóm trưởng | vuminhson87 |
| 1 | Trần Hồ Duy Ân | 52400065 | Thành viên | Tranhoduyan |
| 1 | Nguyễn Anh Quân | 52400310 | Thành viên | Wan2405 |
| 1 | Phạm Đức Thiện | 52400318 | Thành viên | Neiht0603 |

SATQ Nexus là đồ án Công nghệ phần mềm của nhóm mình. Bản demo có ba vai trò: khách hàng, quản lý kho và quản trị viên. Thanh toán dùng dữ liệu giả lập.

## Video demo và tài liệu

- **Video giới thiệu:** Xem link trong [VideoDemo_Nhom1.txt](VideoDemo_Nhom1.txt).
- **Kịch bản kiểm thử:** Xem Chương 7 của báo cáo và [ma trận kiểm thử](docs/system-flow-test-matrix.md).
- **Kinh nghiệm sử dụng AI:** Xem Chương 8 của báo cáo.
- **Mở website trên máy:** [http://127.0.0.1:4173](http://127.0.0.1:4173) sau khi chạy xong các bước bên dưới.

## Hướng dẫn cài đặt và chạy bản build

### Cần cài trước

- **Node.js 24**, có sẵn npm.
- **Docker Desktop**, dùng để chạy PostgreSQL và Redis.

### Cấu trúc dự án

```text
├── backend/          API Express, Docker Compose và migration Prisma
├── frontend/         Giao diện React và ảnh có sẵn của dự án
├── docs/             Tài liệu thiết kế và kiểm thử
└── VideoDemo_Nhom1.txt
```

### Bước 1 – Cài thư viện

Mở hai cửa sổ PowerShell tại thư mục gốc. Giữ mỗi cửa sổ ở thư mục tương ứng cho các bước sau.

**Terminal 1 – Backend**

```powershell
cd backend
npm.cmd ci --include=dev
```

**Terminal 2 – Frontend**

```powershell
cd frontend
npm.cmd ci --include=dev
```

### Bước 2 – Cấu hình file môi trường

Trong **Terminal 1**, tạo `backend/.env` từ file mẫu. Nếu đã có `.env`, lệnh dưới giữ lại file đó.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Giữ `DATABASE_URL` và `REDIS_URL` như file mẫu nếu dùng Docker Compose của dự án. Điền `JWT_SECRET` bằng một chuỗi ngẫu nhiên và thêm hoặc sửa `CORS_ORIGIN`:

```dotenv
CORS_ORIGIN=http://127.0.0.1:4173,http://localhost:4173
```

Bạn có thể tạo giá trị cho `JWT_SECRET` bằng lệnh này rồi dán kết quả vào `.env`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

#### Lựa chọn A – Dùng tài khoản demo hoặc lấy OTP từ terminal

Để trống `SMTP_USER` và `SMTP_PASS`. Bạn vẫn có thể đăng nhập bằng tài khoản seed. Nếu thử đăng ký qua Gmail, mã OTP sẽ hiện ở dòng `[DEV OTP]` trong terminal backend.

#### Lựa chọn B – Gửi OTP vào Gmail

Bật xác minh hai bước cho tài khoản Gmail dùng để gửi và tạo **Mật khẩu ứng dụng (App Password)**. Nhóm dùng `multiwarehousesystem@gmail.com` với tên người gửi **SATQ Nexus**. [Hướng dẫn của Google](https://support.google.com/accounts/answer/185833).

Điền các biến sau trong `backend/.env`, rồi điền mật khẩu ứng dụng vào dòng `SMTP_PASS` trên máy chạy backend:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=multiwarehousesystem@gmail.com
SMTP_PASS=
SMTP_FROM="SATQ Nexus <multiwarehousesystem@gmail.com>"
OTP_TTL_SECONDS=180
OTP_LOG_TO_CONSOLE=false
```

Nếu dùng Gmail khác để gửi, đổi email ở cả `SMTP_USER` và `SMTP_FROM`, rồi dùng mật khẩu ứng dụng của tài khoản đó. Gmail nhập trên form **Đăng ký qua Gmail** là địa chỉ nhận mã. Mã có hiệu lực 3 phút theo cấu hình trên. Nếu backend đang chạy khi bạn sửa `.env`, khởi động lại backend để nạp cấu hình.

### Bước 3 – Khởi tạo database

Mở Docker Desktop. Trong **Terminal 1** ở `backend/`, chạy:

```powershell
docker compose up -d
docker compose ps
```

Chờ `mw-postgres` và `mw-redis` báo `healthy`. Sau đó chạy:

```powershell
npm.cmd run db:generate
npm.cmd run db:deploy
```

Nếu dùng **database demo mới**, chạy thêm `npm.cmd run db:seed` để tạo kho, tài khoản, sản phẩm và tồn mẫu.

### Bước 4 – Chạy backend và bản build frontend

**Terminal 1 – Backend**

```powershell
npm.cmd start
```

Kiểm tra [API health](http://127.0.0.1:3001/api/health). Khi API và database đều báo `ok`, backend đã sẵn sàng.

**Terminal 2 – Frontend**

```powershell
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Giữ hai cửa sổ mở rồi vào [website](http://127.0.0.1:4173). Frontend mặc định gọi API tại `http://127.0.0.1:3001`. Nếu đổi địa chỉ API, tạo `frontend/.env.local`, đặt `VITE_API_URL` theo địa chỉ mới rồi build lại. Nếu đổi địa chỉ mở web, sửa `CORS_ORIGIN` trong backend cho khớp.

## Tài khoản đăng nhập thử

Các tài khoản dưới đây có sau khi seed database demo với cấu hình mặc định. Mật khẩu là `123456`.

| Vai trò | Tài khoản |
| --- | --- |
| Khách hàng | `customer`, `customer2` |
| Quản lý kho | `warehouse`, `warehouse2`, `warehouse3` |
| Quản trị viên | `admin` |

## Các file cần tạo sau khi giải nén

Bản ZIP chứa mã nguồn và file cấu hình mẫu. Khi chạy lần đầu trên máy mới, các bước trên sẽ giúp bạn tạo cấu hình riêng, cài thư viện và khởi tạo dữ liệu demo.

| File hoặc thư mục | Cách chuẩn bị |
| --- | --- |
| `backend/.env` | Tạo từ `backend/.env.example`. Giữ khóa JWT và mật khẩu SMTP riêng trong file này. |
| `frontend/.env.local` | Tạo khi cần đổi địa chỉ backend trước lúc build. |
| `node_modules/`, `frontend/dist/` | Sinh khi chạy lệnh cài thư viện và build. |
| `backend/uploads/` | Backend tự tạo khi tải ảnh lên. Chép thư mục này nếu chuyển dữ liệu cũ sang máy khác. |
| `backend/backups/` | Bản sao lưu chỉ cần khi muốn khôi phục dữ liệu cũ. |
| Log, coverage, `dist-ssr/`, cấu hình trình soạn thảo | Có thể bỏ qua khi cài bản demo. |

## Ghi chú

- Lần sau chỉ cần bật Docker, chạy `docker compose up -d` nếu hai container chưa chạy, rồi mở lại backend và frontend như Bước 4. Chạy lại `db:deploy` khi có migration mới. Build lại khi frontend hoặc `VITE_API_URL` thay đổi.
- Nếu web mở được nhưng tải danh mục báo lỗi, kiểm tra backend ở cổng `3001` và địa chỉ web trong `CORS_ORIGIN`.
- Để dừng, bấm **Ctrl+C** ở hai terminal. Bạn có thể dùng `docker compose stop` trong `backend/` để dừng PostgreSQL và Redis. Compose giữ dữ liệu PostgreSQL trong volume `mw_pgdata`.
- Nếu đưa lên máy chủ, phục vụ `frontend/dist/` qua HTTPS, cấu hình các đường dẫn giao diện trả về `index.html` và đặt `VITE_API_URL`, `CORS_ORIGIN` theo địa chỉ thật. Dùng tài khoản, khóa JWT và cấu hình SMTP của môi trường triển khai.

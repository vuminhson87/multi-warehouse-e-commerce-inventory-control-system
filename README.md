# Hệ thống Thương mại điện tử và Quản lý tồn kho đa kho

**Multi-Warehouse E-Commerce & Inventory Control System – SATQ Nexus**

| Nhóm | Họ và tên | MSSV | Vai trò | Tài khoản GitHub |
| :--: | --- | --- | --- | --- |
| 1 | Vũ Minh Sơn | 52400089 | Nhóm trưởng | vuminhson87 |
| 1 | Trần Hồ Duy Ân | 52400065 | Thành viên | Tranhoduyan |
| 1 | Nguyễn Anh Quân | 52400310 | Thành viên | Wan2405 |
| 1 | Phạm Đức Thiện | 52400318 | Thành viên | Neiht0603 |

## Tài liệu phục vụ đánh giá đồ án

- **Báo cáo cuối kỳ:** [Report_Nhom1.pdf](Report_Nhom1.pdf).
- **Video demo:** [VideoDemo_Nhom1.txt](VideoDemo_Nhom1.txt).
- **Website triển khai (Deploy):** [LinkDeploy_Nhom1.txt](LinkDeploy_Nhom1.txt).
- **Minh chứng quá trình đóng góp mã nguồn trên GitHub:** [MinhChung_Commit_GitHub_Nhom1.pdf](MinhChung_Commit_GitHub_Nhom1.pdf).
- **Kinh nghiệm sử dụng AI:** Được trình bày tại Chương 8 của báo cáo, bao gồm quá trình ứng dụng AI trong thực hiện đồ án, những hạn chế, phương pháp kiểm chứng và bài học kinh nghiệm của nhóm.
- **Kinh nghiệm và định hướng cá nhân:** Được trình bày tại Chương 9 của báo cáo, gồm 4 trang tương ứng với 4 thành viên, trình bày những kinh nghiệm, bài học và định hướng phát triển cá nhân sau quá trình thực hiện đồ án.

---

## YÊU CẦU PHẦN MỀM CẦN CÀI TRƯỚC

- **Node.js 24:** https://nodejs.org/
- **npm:** Đi kèm khi cài đặt Node.js, không cần cài thêm.
- **Docker Desktop:** https://www.docker.com/products/docker-desktop/

Docker Desktop được sử dụng để chạy PostgreSQL và Redis. Không cần cài đặt riêng hai phần mềm này.

Cần kết nối Internet trong lần đầu cài đặt để tải thư viện và Docker images.

## CẤU TRÚC DỰ ÁN

Các thành phần chính của bài nộp:

```text
multi-warehouse-e-commerce-inventory-control-system/
├── backend/                          API Node.js + Express (cổng 3001)
├── frontend/                         React + Vite (cổng 5173)
├── README.md                         Hướng dẫn cài đặt và sử dụng
├── Report_Nhom1.pdf                  Báo cáo cuối kỳ
├── VideoDemo_Nhom1.txt               Đường dẫn video demo
├── LinkDeploy_Nhom1.txt              Đường dẫn website triển khai
└── MinhChung_Commit_GitHub_Nhom1.pdf   Minh chứng đóng góp mã nguồn
```

---

## BƯỚC 1 – CÀI ĐẶT THƯ VIỆN

Mở hai cửa sổ PowerShell riêng biệt tại thư mục gốc của dự án.

**Terminal 1 – Backend**

```powershell
cd backend
npm install
```

**Terminal 2 – Frontend**

```powershell
cd frontend
npm install
```

Giữ nguyên hai cửa sổ terminal tại thư mục tương ứng để thực hiện các bước tiếp theo.

---

## BƯỚC 2 – CẤU HÌNH FILE .ENV (QUAN TRỌNG)

Trong Terminal 1 (Backend), chạy:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Giữ nguyên các thông số PostgreSQL và Redis trong file mẫu:

```dotenv
DATABASE_URL="postgresql://mw_user:mw_password@localhost:5432/multi_warehouse?schema=public&connection_limit=20"
REDIS_URL="redis://localhost:6379"
REDIS_ENABLED=true
```

Tạo khóa JWT bằng lệnh:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Sao chép chuỗi vừa tạo vào `JWT_SECRET` và thêm hoặc cập nhật các thông số sau trong `backend/.env`:

```dotenv
JWT_SECRET=chuoi_vua_tao
JWT_EXPIRES_IN=2h
CORS_ORIGIN=http://127.0.0.1:5173,http://localhost:5173
```

---

### Hai lựa chọn cấu hình gửi mã xác thực OTP qua Gmail

#### LỰA CHỌN A – Gửi mã OTP trực tiếp vào Gmail

Sử dụng tài khoản Gmail của nhóm hoặc tài khoản Gmail cá nhân để gửi mã xác thực OTP.

**Hướng dẫn tạo mật khẩu ứng dụng (App Password):**

- Bật xác minh hai bước (2-Step Verification) tại:
  https://myaccount.google.com/security
- Truy cập: https://myaccount.google.com/apppasswords
- Tạo mật khẩu ứng dụng với tên `SATQ Nexus`.
- Sao chép mật khẩu ứng dụng gồm 16 ký tự.

**Cập nhật các thông số trong file `backend/.env`:**

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
SMTP_FROM="SATQ Nexus <your_email@gmail.com>"
OTP_TTL_SECONDS=180
OTP_LOG_TO_CONSOLE=false
```

**Lưu ý:**

- `SMTP_USER`: Địa chỉ Gmail dùng để gửi mã OTP.
- `SMTP_PASS`: Mật khẩu ứng dụng vừa tạo, không phải mật khẩu đăng nhập Gmail.
- `SMTP_FROM`: Tên và địa chỉ email của người gửi.
- Mã OTP được gửi đến địa chỉ Gmail nhập trên giao diện đăng ký và có hiệu lực trong 3 phút.
- Lưu file `.env` và khởi động lại backend nếu đang chạy.

#### LỰA CHỌN B – Chạy demo không cần cấu hình Gmail (Đơn giản nhất)

Giữ các thông số sau:

```dotenv
SMTP_USER=
SMTP_PASS=
OTP_TTL_SECONDS=180
OTP_LOG_TO_CONSOLE=true
```

- Có thể sử dụng toàn bộ tài khoản đăng nhập demo sau khi khởi tạo dữ liệu.
- Khi đăng ký tài khoản mới qua Gmail, mã OTP sẽ được hiển thị tại dòng `[DEV OTP]` trong terminal backend.
- Không cần cấu hình tài khoản Gmail gửi thư hoặc tạo mật khẩu ứng dụng.
- Khi đăng ký tài khoản mới, vẫn nhập địa chỉ Gmail hợp lệ trên giao diện đăng ký và lấy mã OTP từ terminal backend.

---

## BƯỚC 3 – KHỞI TẠO CƠ SỞ DỮ LIỆU

Mở Docker Desktop và chờ Docker khởi động hoàn tất.

Trong **Terminal 1 – Backend**, chạy:

```powershell
docker compose up -d
docker compose ps
```

Đảm bảo hai container sau đều ở trạng thái `healthy`:

- `mw-postgres`: PostgreSQL (cổng 5432).
- `mw-redis`: Redis (cổng 6379).

Nếu container vẫn ở trạng thái `starting`, chờ thêm và chạy lại lệnh `docker compose ps` để kiểm tra.

### 3.1. Khởi tạo dữ liệu cơ bản

Chạy lần lượt các lệnh:

```powershell
npm run db:generate
npm run db:deploy
npm run db:seed
```

Trong đó:

- `db:generate`: Sinh Prisma Client.
- `db:deploy`: Áp dụng các migration có sẵn để thiết lập cấu trúc cơ sở dữ liệu.
- `db:seed`: Khởi tạo dữ liệu demo gồm sản phẩm, kho hàng, tồn kho và tài khoản người dùng.

### 3.2. Import dữ liệu nghiệp vụ mẫu (Tùy chọn để trải nghiệm đầy đủ nghiệp vụ)

Nhóm đã chuẩn bị các file SQL trong thư mục `backend/prisma/seeds/` nhằm bổ sung dữ liệu phục vụ quá trình trải nghiệm và đánh giá đồ án, bao gồm:

- Tài khoản khách hàng mẫu.
- Đơn hàng ở các trạng thái khác nhau.
- Lịch sử mua hàng và thanh toán.
- Tiến độ giao vận.
- Lịch sử biến động tồn kho.
- Dữ liệu phục vụ các dashboard quản lý.

Trong **Terminal 1 – Backend**, sao chép và thực hiện toàn bộ khối lệnh sau:

```powershell
$files = Get-ChildItem .\prisma\seeds\*.sql | Sort-Object Name

foreach ($file in $files) {
    Write-Host "Importing $($file.Name)..."

    docker cp "$($file.FullName)" "mw-postgres:/tmp/$($file.Name)"
    if ($LASTEXITCODE -ne 0) { throw "Copy failed: $($file.Name)" }

    docker exec mw-postgres psql -U mw_user -d multi_warehouse -v ON_ERROR_STOP=1 -f "/tmp/$($file.Name)"
    if ($LASTEXITCODE -ne 0) { throw "Import failed: $($file.Name)" }
}
```

Các file SQL được thực thi lần lượt theo thứ tự từ 01 đến 08, trong đó file cuối cùng thực hiện đồng bộ tồn kho, lịch sử biến động, cảnh báo tồn kho thấp và sequence của cơ sở dữ liệu.

**Lưu ý:**

- Thực hiện bước này sau khi chạy thành công `db:seed`.
- Chỉ thực hiện bước này trên cơ sở dữ liệu demo mới được khởi tạo bằng `db:seed` với cấu hình mặc định.
- Không cần thực hiện lại quá trình seed và import dữ liệu mỗi lần khởi động hệ thống.

---

## BƯỚC 4 – CHẠY DỰ ÁN

Sau khi hoàn tất quá trình khởi tạo cơ sở dữ liệu, thực hiện các bước sau để khởi chạy hệ thống.

### Terminal 1 – Backend

Tại thư mục `backend/`, chạy:

```powershell
npm run dev
```

- Địa chỉ Backend: http://localhost:3001
- Kiểm tra trạng thái API: http://127.0.0.1:3001/api/health

Khi kết quả kiểm tra hiển thị `success: true`, `api: ok` và `database: ok`, backend đã sẵn sàng.

### Terminal 2 – Frontend

Tại thư mục `frontend/`, chạy:

```powershell
npm run dev
```

Giữ cả hai cửa sổ terminal và Docker Desktop hoạt động trong suốt quá trình trải nghiệm hệ thống.

**Truy cập website tại:** [http://localhost:5173](http://localhost:5173)

---

## TÀI KHOẢN ĐĂNG NHẬP DEMO

Các tài khoản dưới đây được tạo tự động sau khi chạy `db:seed` với cấu hình mặc định.

| Vai trò | Tên đăng nhập | Mật khẩu |
| --- | --- | --- |
| Khách hàng | `customer` | `123456` |
| Khách hàng | `customer2` | `123456` |
| Quản lý kho | `warehouse` | `123456` |
| Quản lý kho | `warehouse2` | `123456` |
| Quản lý kho | `warehouse3` | `123456` |
| Quản trị viên | `admin` | `123456` |

Hệ thống hỗ trợ ba vai trò người dùng với chức năng và phạm vi quyền hạn khác nhau.

Chức năng thanh toán sử dụng cổng thanh toán giả lập, không phát sinh giao dịch tài chính thực tế.

---

## KHỞI ĐỘNG LẠI DỰ ÁN

Ở những lần sử dụng tiếp theo, không cần cài lại thư viện hoặc khởi tạo lại dữ liệu.

Mở Docker Desktop và hai terminal tại thư mục gốc của dự án.

**Terminal 1 – Backend**

```powershell
cd backend
docker compose up -d
docker compose ps
```

Đảm bảo PostgreSQL và Redis đã ở trạng thái `healthy`, sau đó chạy:

```powershell
npm run dev
```

**Terminal 2 – Frontend**

```powershell
cd frontend
npm run dev
```

**Truy cập website tại:** [http://localhost:5173](http://localhost:5173)

---

## GHI CHÚ VÀ XỬ LÝ LỖI

- **Lỗi Docker:** Kiểm tra Docker Desktop đã được khởi động hay chưa.
- **Lỗi kết nối database:** Kiểm tra trạng thái PostgreSQL và Redis bằng `docker compose ps` trong thư mục `backend/`.
- **Không đăng nhập được:** Kiểm tra đã thực hiện lệnh `npm run db:seed` hay chưa.
- **Website không tải được dữ liệu:** Kiểm tra backend đang chạy tại cổng 3001 và cấu hình `CORS_ORIGIN` trong `backend/.env`.
- **Không nhận được OTP:** Kiểm tra cấu hình Gmail SMTP hoặc sử dụng Lựa chọn B để lấy mã OTP từ terminal backend.
- **Lỗi thực thi npm trên PowerShell:** Nếu PowerShell chặn thực thi `npm.ps1`, có thể sử dụng `npm.cmd` thay cho `npm` trong các câu lệnh tương ứng.
- **Lỗi trùng cổng:** Đảm bảo các cổng 3001, 5173, 5432 và 6379 không bị ứng dụng khác sử dụng. Có thể kiểm tra bằng lệnh:

```powershell
netstat -ano | findstr :3001
```

Thay `3001` bằng cổng cần kiểm tra.

- Sau khi chỉnh sửa `backend/.env`, cần khởi động lại backend để áp dụng cấu hình mới.
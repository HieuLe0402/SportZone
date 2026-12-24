# SportZone — Website Quản Lý Bán Trang Thiết Bị & Thời Trang Thể Thao

Ứng dụng web full-stack quản lý và bán trang thiết bị, giày dép và thời trang thể thao, xây dựng trên bộ khung **React (Vite) + Node.js Express + MySQL (`mysql2`)**.

---

## 1. Kiến trúc & Công nghệ

- **Frontend:** React 18 (Vite), React Router 6, Axios
- **Backend:** Node.js (≥ 20) + Express (ESM), `zod` (validation), JWT + `bcryptjs`
- **Database:** MySQL 8+ sử dụng `mysql2` (SQL thuần tham số `?`, không ORM)

### Thư viện thêm ngoài base & lý do
| Thư viện | Nơi dùng | Lý do |
|---|---|---|
| `multer` | `server` | Hỗ trợ Admin tải lên ảnh sản phẩm lưu trữ nội bộ (`server/uploads/products`) |
| `tailwindcss` + `@tailwindcss/vite` | `client` | Xây dựng giao diện cửa hàng & trang quản trị responsive, đồng nhất, dễ đọc |
| `lucide-react` | `client` | Bộ icon nhẹ, sắc nét cho thanh điều hướng, giỏ hàng, biểu mẫu, bảng quản trị |
| `recharts` | `client` | Vẽ biểu đồ doanh thu 14 ngày & phân bố trạng thái đơn hàng tại Dashboard Admin |
| `qrcode.react` | `client` | Sinh mã QR thanh toán chuyển khoản trực tiếp (SVG) kèm mã đơn và số tiền ngay tại trình duyệt |

### Phần lõi giữ nguyên từ base
- `server/src/config/env.js`, `server/src/config/db.js`
- `server/scripts/migrate.js`, `server/src/utils/AppError.js`, `server/src/utils/asyncHandler.js`
- `server/src/middlewares/validate.js`, `errorHandler.js`, `notFound.js`
- `server/src/middlewares/auth.js` (giữ nguyên `requireAuth`, bổ sung `optionalAuth` cho route xem sản phẩm công khai)
- `client/src/api/http.js`, `client/src/context/AuthContext.jsx` (bổ sung `updateProfile`, `isAdmin`)
- Đã xoá module mẫu `items` sau khi hoàn thiện các module nghiệp vụ chính.

---

## 2. Yêu cầu môi trường & Cài đặt

- Node.js ≥ 20
- MySQL 8+ đang chạy trên máy, đã tạo sẵn database rỗng:
  ```sql
  CREATE DATABASE sport_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  ```

### Các bước chạy lần đầu
```bash
# 1. Cài đặt dependencies cho cả server và client
npm install

# 2. Tạo file cấu hình môi trường (Windows PowerShell)
Copy-Item server/.env.example server/.env
# Mở server/.env, điền DB_USER, DB_PASSWORD, DB_NAME=sport_shop và JWT_SECRET (chuỗi ngẫu nhiên dài)

# 3. Chạy migration tạo bảng
npm run migrate

# 4. Nạp dữ liệu mẫu (tài khoản demo, danh mục, hãng, 16 sản phẩm + biến thể ảnh thật, đơn hàng mẫu)
npm run seed

# 5. Chạy đồng thời server (:4000) và client (:5173)
npm run dev
```

Truy cập:
- Giao diện web: http://localhost:5173
- Kiểm tra API & kết nối DB: http://localhost:4000/api/health

### Các lệnh khác
| Lệnh | Công dụng |
|---|---|
| `npm run dev` | Chạy đồng thời backend và frontend |
| `npm run migrate` | Chạy các file SQL migration chưa áp dụng trong `server/migrations/` |
| `npm run seed` | Tạo dữ liệu mẫu (chạy lại nhiều lần không lỗi) |
| `npm run build` | Build production frontend ra `client/dist` |
| `npm run start` | Chạy server chế độ thường |
| `npm test` | Chạy kiểm thử backend (`node --test`) |

---

## 3. Tài khoản demo (chỉ dùng cho môi trường học tập)

| Vai trò | Email | Mật khẩu | Ghi chú |
|---|---|---|---|
| **Admin** | `admin@sportshop.vn` | `Admin@12345` | Quản trị danh mục, hãng, sản phẩm/biến thể, đơn hàng, thống kê, khoá tài khoản |
| **Customer 1** | `customer@sportshop.vn` | `Customer@12345` | Có sẵn SĐT, địa chỉ mặc định, 1 sản phẩm trong giỏ và lịch sử đơn hàng |
| **Customer 2** | `customer2@sportshop.vn` | `Customer@12345` | Dùng kiểm chứng quyền sở hữu (không xem/huỷ được đơn của Customer 1) |
| **Locked User** | `locked@sportshop.vn` | `Locked@12345` | Tài khoản bị khoá (`is_active = 0`) để kiểm chứng middleware `requireActiveUser` |

---

## 4. Tính năng chính & Kịch bản Demo (Mục 5.4)

### Tính năng chính: **Luồng Mua hàng & Thanh toán (Checkout Transaction)**
Luồng nghiệp vụ trung tâm giúp khách hàng chọn biến thể sản phẩm thể thao (Size/Màu sắc/Trọng lượng), quản lý giỏ hàng và đặt hàng qua **MySQL Transaction**:
1. Đăng nhập tài khoản `customer@sportshop.vn`.
2. Trên trang chủ `/`, lọc hoặc tìm kiếm sản phẩm, bấm vào chi tiết `/products/:id`, chọn Size/Màu và số lượng → bấm **Thêm vào giỏ** (hoặc **Mua ngay**).
3. Vào `/cart` kiểm tra số lượng → bấm **Tiến hành đặt hàng** sang `/checkout`.
4. Xác nhận thông tin giao hàng, chọn phương thức thanh toán (`COD` hoặc `Chuyển khoản / Quét mã QR`), bấm **Xác nhận đặt hàng**.
5. Hệ thống chạy Transaction: khoá dòng tồn kho (`FOR UPDATE`), kiểm tra đủ hàng, tính tổng tiền ở server, tạo `orders` + `order_items`, trừ `stock` ở `product_variants`, ghi `order_status_logs`, xoá `cart_items`:
   - Nếu chọn **COD** → chuyển sang chi tiết đơn `/orders/:id?placed=1`.
   - Nếu chọn **Chuyển khoản / Quét mã QR** → chuyển thẳng sang cổng thanh toán QR `/orders/:id/payment` (hiển thị mã QR, số tiền, mã đơn hàng, đồng hồ đếm ngược 10 phút, hướng dẫn chuyển khoản và nút **Tôi đã chuyển khoản — Xem đơn hàng**).

### Kịch bản kiểm thử lỗi (Demo ít nhất 3 tình huống lỗi)
1. **Bấm đúp / gửi trùng đơn hàng:** Nút "Xác nhận đặt hàng" tự khoá khi đang gửi và API dùng `idempotency_key` (`UNIQUE(user_id, idempotency_key)`) → không tạo 2 đơn hàng trùng.
2. **Đặt vượt tồn kho hoặc sản phẩm hết hàng:** Ví dụ chọn biến thể `XL - Trắng` của *Áo Thun Chạy Bộ Dri-FIT Pro* (`stock = 0`) hoặc đặt vượt số tồn của *Bộ Tạ Tay 15kg* (`stock = 2`) → Transaction rollback hoàn toàn, trả `409 INSUFFICIENT_STOCK` và giữ nguyên dữ liệu giỏ/tồn kho.
3. **Vi phạm quyền / Tài khoản bị khoá / Sai vai trò:**
   - Gọi API giỏ hàng/đơn hàng không có token → `401 UNAUTHORIZED`.
   - Customer gọi API `/api/admin/stats` hoặc tạo/sửa/xoá sản phẩm → `403 FORBIDDEN` (`requireRole`).
   - Customer 2 gọi `GET /api/orders/:id` hoặc `PATCH /api/orders/:id/cancel` đơn của Customer 1 → `403 FORBIDDEN`.
   - Tài khoản `locked@sportshop.vn` đăng nhập hoặc gọi API được bảo vệ → `403 ACCOUNT_LOCKED` (`requireActiveUser`).

### Lệnh `curl.exe` mẫu kiểm thử nhanh khi demo (Windows PowerShell)
*(Đảm bảo server đang chạy ở `http://localhost:4000`)*
```powershell
# 1. Không có token -> 401 UNAUTHORIZED
curl.exe -i http://localhost:4000/api/orders

# 2. Tài khoản bị khoá đăng nhập -> 403 ACCOUNT_LOCKED
curl.exe -i -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"locked@sportshop.vn\",\"password\":\"Locked@12345\"}"

# 3. Lấy token Customer 1 và thử gọi API Admin -> 403 FORBIDDEN
$cus = (curl.exe -s -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"customer@sportshop.vn\",\"password\":\"Customer@12345\"}" | ConvertFrom-Json).token
curl.exe -i http://localhost:4000/api/admin/stats -H "Authorization: Bearer $cus"

# 4. Customer 2 xem đơn hàng của Customer 1 -> 403 FORBIDDEN
$cus2 = (curl.exe -s -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"customer2@sportshop.vn\",\"password\":\"Customer@12345\"}" | ConvertFrom-Json).token
curl.exe -i http://localhost:4000/api/orders/3 -H "Authorization: Bearer $cus2"

# 5. Đặt vượt tồn kho (transaction rollback) -> 409 INSUFFICIENT_STOCK
curl.exe -i -X POST http://localhost:4000/api/orders -H "Authorization: Bearer $cus" -H "Content-Type: application/json" -d "{\"receiver_name\":\"Demo\",\"receiver_phone\":\"0912345678\",\"shipping_address\":\"Ha Noi\",\"payment_method\":\"cod\",\"mode\":\"buy_now\",\"items\":[{\"variant_id\":1,\"quantity\":99}]}"
```

---

## 5. Tài liệu thiết kế
- Sơ đồ ERD: [docs/erd.png](docs/erd.png)
- Tài liệu API chi tiết: [docs/api.md](docs/api.md)

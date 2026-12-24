# Tài liệu API — SportZone

Mọi endpoint đều có tiền tố `/api`.
Định dạng lỗi thống nhất:
```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Mô tả lỗi dễ hiểu",
    "details": [{ "path": "body.field", "message": "..." }]
  }
}
```

## Thứ tự Middleware chuẩn trên Route
- **Route công khai có tuỳ biến admin (`GET /categories`, `/brands`, `/products`):**
  `optionalAuth → validate → controller`
- **Route khách hàng đã đăng nhập (`cart`, `orders`, `auth/me`):**
  `requireAuth → requireActiveUser → validate → controller`
- **Route quản trị (`admin/*`, CRUD `categories`/`brands`/`products`, `uploads`):**
  `requireAuth → requireActiveUser → requireRole('admin') → validate → controller`

### Giải thích các Middleware
1. `requireAuth` (`middlewares/auth.js`): Xác thực JWT từ header `Authorization: Bearer <token>`, sai/thiếu/hết hạn trả `401 UNAUTHORIZED`.
2. `requireActiveUser` (`middlewares/requireActiveUser.js` — **middleware tự viết**): Truy vấn CSDL kiểm tra tài khoản còn tồn tại và `is_active = 1` (chặn tài khoản bị khoá trả `403 ACCOUNT_LOCKED`) đồng thời đồng bộ `req.user.role`.
3. `requireRole(...roles)` (`middlewares/requireRole.js`): Kiểm tra vai trò `req.user.role`, sai quyền trả `403 FORBIDDEN`.
4. `validate({ body, query, params })` (`middlewares/validate.js`): Kiểm tra dữ liệu đầu vào bằng `zod`, lỗi trả `400 VALIDATION_ERROR` kèm `details`.

---

## 1. Hệ thống & Xác thực (`/api/health`, `/api/auth`)

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/health` | Public | Kiểm tra trạng thái server & MySQL (`200` hoặc `503 DB_UNAVAILABLE`) |
| POST | `/api/auth/register` | Public | Đăng ký tài khoản `customer` (`{ email, password, name, phone?, default_address? }`) → `201 { user, token }`. Mật khẩu 8–72 ký tự, **bắt buộc có ít nhất 1 chữ in hoa và 1 ký tự đặc biệt**, sai trả `400 VALIDATION_ERROR` kèm `details` |
| POST | `/api/auth/login` | Public | Đăng nhập (`{ email, password }`) → `200 { user, token }` (`403` nếu bị khoá) |
| GET | `/api/auth/me` | Auth + Active | Lấy thông tin tài khoản hiện tại → `200 { user }` |
| PATCH | `/api/auth/me` | Auth + Active | Cập nhật `name`, `phone`, `default_address` → `200 { user }` |

---

## 2. Danh mục & Thương hiệu (`/api/categories`, `/api/brands`)

| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| GET | `/api/categories` | Public / Admin (`include_inactive=true`) | Phân trang (`page`, `limit`), tìm `search`, sắp xếp `sort` |
| GET | `/api/categories/:id` | Public | Chi tiết danh mục |
| POST | `/api/categories` | Admin | Tạo danh mục (`{ name, slug?, description?, image_url?, is_active? }`) → `201` |
| PATCH | `/api/categories/:id` | Admin | Cập nhật danh mục |
| DELETE | `/api/categories/:id` | Admin | Xoá danh mục (`409 CATEGORY_IN_USE` nếu đang có sản phẩm) |
| GET | `/api/brands` | Public / Admin (`include_inactive=true`) | Phân trang, tìm kiếm, sắp xếp |
| GET | `/api/brands/:id` | Public | Chi tiết thương hiệu |
| POST | `/api/brands` | Admin | Tạo thương hiệu (`{ name, slug?, country?, description?, is_active? }`) → `201` |
| PATCH | `/api/brands/:id` | Admin | Cập nhật thương hiệu |
| DELETE | `/api/brands/:id` | Admin | Xoá thương hiệu (`409 BRAND_IN_USE` nếu đang có sản phẩm) |

---

## 3. Sản phẩm, Biến thể & Upload ảnh (`/api/products`, `/api/uploads`)

| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| GET | `/api/products` | Public / Admin | Lọc: `search`, `category_id`, `brand_id`, `product_type`, `gender`, `min_price`, `max_price`, `in_stock`, `featured`, `include_inactive`; Sắp xếp: `newest`, `price_asc`, `price_desc`, `name_asc`; Phân trang: `page`, `limit` |
| GET | `/api/products/:id` | Public / Admin | Chi tiết sản phẩm kèm mảng `variants` |
| POST | `/api/products` | Admin | Tạo sản phẩm + biến thể ban đầu (transaction) → `201` |
| PATCH | `/api/products/:id` | Admin | Cập nhật thông tin sản phẩm |
| DELETE | `/api/products/:id` | Admin | Xoá sản phẩm (`409 PRODUCT_HAS_ORDERS` nếu đã có đơn hàng) |
| POST | `/api/products/:id/variants` | Admin | Thêm biến thể (`{ sku, size, color, price, stock, is_active? }`) → `201` |
| PATCH | `/api/products/:id/variants/:variantId` | Admin | Cập nhật giá/tồn kho/trạng thái biến thể |
| DELETE | `/api/products/:id/variants/:variantId` | Admin | Xoá biến thể (`409 VARIANT_HAS_ORDERS` nếu đã có đơn hàng) |
| POST | `/api/uploads/image` | Admin | Upload ảnh (`multipart/form-data`, field `image`, tối đa 5MB) → `201 { url, filename, size }` |

---

## 4. Giỏ hàng (`/api/cart`) — Yêu cầu đăng nhập

| Method | Đường dẫn | Quyền | Body / Kết quả |
|---|---|---|---|
| GET | `/api/cart` | Auth + Active | `{ items, total_items, subtotal }` |
| POST | `/api/cart/items` | Auth + Active | Body `{ variant_id, quantity }` → kiểm tra tồn kho (`409 INSUFFICIENT_STOCK` nếu vượt), trả giỏ hàng mới |
| PATCH | `/api/cart/items/:variantId` | Auth + Active | Body `{ quantity }` → cập nhật số lượng (kiểm tra tồn kho) |
| DELETE | `/api/cart/items/:variantId` | Auth + Active | Xoá 1 sản phẩm khỏi giỏ hàng của chính mình |
| DELETE | `/api/cart` | Auth + Active | Làm trống toàn bộ giỏ hàng của chính mình |

---

## 5. Đơn hàng (`/api/orders` & `/api/admin/orders`)

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/orders` | Auth + Active | **Transaction tạo đơn:** khoá tồn kho `FOR UPDATE`, kiểm tra tồn & `idempotency_key`, tạo `orders` + `order_items`, trừ `stock`, ghi `order_status_logs`, xoá `cart_items` (khi `mode = "cart"`). |
| GET | `/api/orders` | Auth + Active | Danh sách đơn hàng **của chính mình**, có `page`, `limit`, `search`, `status`, `sort` |
| GET | `/api/orders/:id` | Auth + Active (Owner hoặc Admin) | Chi tiết đơn hàng (`items` + `status_logs`). Nếu đơn của người khác → `403 FORBIDDEN` |
| PATCH | `/api/orders/:id/cancel` | Auth + Active (Owner hoặc Admin) | **Transaction huỷ đơn:** khách chỉ huỷ khi `pending`; hoàn lại `stock` cho `product_variants` |
| GET | `/api/admin/orders` | Admin | Toàn bộ đơn hàng hệ thống, hỗ trợ `page`, `limit`, `search`, `status`, `sort` |
| PATCH | `/api/admin/orders/:id/status` | Admin | Chuyển trạng thái hợp lệ (`pending → confirmed → shipping → completed` hoặc `cancelled` hoàn kho) |

### Mẫu Body tạo đơn (`POST /api/orders`)
```json
{
  "receiver_name": "Nguyễn Minh Anh",
  "receiver_phone": "0912345678",
  "shipping_address": "25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
  "payment_method": "cod",
  "mode": "cart",
  "note": "Giao giờ hành chính",
  "idempotency_key": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Mẫu Response (`201 Created`)
```json
{
  "duplicate": false,
  "order": {
    "id": 4,
    "order_code": "SP-20261223-A1B2C3",
    "status": "pending",
    "total_amount": 980000,
    "items": [
      {
        "variant_id": 2,
        "product_name_snapshot": "Áo Thun Chạy Bộ Dri-FIT Pro",
        "variant_label_snapshot": "M - Đen",
        "unit_price": 490000,
        "quantity": 2,
        "line_total": 980000
      }
    ],
    "status_logs": [
      { "from_status": null, "to_status": "pending", "note": "Khách hàng đặt đơn mới" }
    ]
  }
}
```

---

## 6. Thống kê & Quản lý Người dùng (`/api/admin/stats`, `/api/admin/users`)

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/admin/stats` | Admin | Trả `summary`, `revenue_by_day` (14 ngày), `orders_by_status`, `top_products`, `low_stock_variants` |
| GET | `/api/admin/users` | Admin | Danh sách người dùng (`page`, `limit`, `search`, `role`, `is_active`, `sort`) |
| PATCH | `/api/admin/users/:id/status` | Admin | Khoá/mở khoá tài khoản `{ is_active: boolean }` (không thể tự khoá chính mình) |

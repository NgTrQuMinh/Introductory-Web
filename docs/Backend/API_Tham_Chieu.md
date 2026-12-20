# API THAM CHIẾU — TOÀN BỘ ENDPOINT

**Mã việc:** WBS 3.3–3.5, 4.8, 5.1–5.6
**Phiên bản:** 1.0 — 20/12/2026
**Base URL (local):** `http://localhost:5000/api` · **Production:** `https://<tên-miền>/api`
**Căn cứ:** `Server/src/routes/` và các schema trong `Server/src/validation/`.

> Tài liệu này tách chi tiết bảng endpoint từ `README.md`. README chỉ giữ 5–6 endpoint chính kèm ví dụ `curl`.

---

## 1. Xác thực và quy ước chung

- Endpoint có 🔒 cần header `Authorization: Bearer <token>` lấy từ `POST /api/auth/login`. Token JWT hạn **7 ngày**; đổi mật khẩu làm tăng `tokenVersion` nên token cũ trả `401`.
- Response thành công dùng envelope `{ "success": true, "data": ... }`; lỗi dùng `{ "success": false, "error": { "code", "message", "details" } }`.
- `details` là mảng `{ field, message }` với lỗi `400 VALIDATION_ERROR`, dùng để gắn lỗi vào đúng ô trên form.
- Mỗi response có header `X-Request-Id`; gửi kèm mã này khi cần tra log server.
- Giới hạn chung: body JSON/urlencoded ≤ 100KB, tối đa 50 tham số; rate limit toàn API 600 yêu cầu/15 phút/IP (bỏ qua `/health`).

## 2. Danh sách 31 endpoint

| #  | Method | Đường dẫn                      | Mô tả                                                             | Kết quả                      |
| -- | ------ | ------------------------------ | ----------------------------------------------------------------- | ---------------------------- |
| 1  | GET    | `/api`                         | Thông tin API + danh sách endpoint                                | 200                          |
| 2  | GET    | `/api/health`                  | Trạng thái server + DB                                            | 200                          |
| 3  | GET    | `/api/health/ready`            | Readiness: DB đã sẵn sàng chưa                                    | 200 / 503                    |
| 4  | POST   | `/api/auth/login`              | Đăng nhập admin → JWT 7 ngày                                      | 200 / 401 / 429              |
| 5  | GET    | `/api/auth/me`                 | Admin của phiên hiện tại 🔒                                       | 200 / 401                    |
| 6  | PUT    | `/api/auth/password`           | Đổi mật khẩu, thu hồi token cũ 🔒                                 | 200 / 400 / 401              |
| 7  | GET    | `/api/categories`              | Nhóm món đang hiển thị (hoặc tất cả nếu `includeInactive=true` 🔒) | 200 / 401                    |
| 8  | POST   | `/api/categories`              | Thêm nhóm 🔒                                                      | 201 / 400 / 401 / 409        |
| 9  | PUT    | `/api/categories/:id`          | Sửa nhóm 🔒                                                       | 200 / 400 / 401 / 404 / 409  |
| 10 | DELETE | `/api/categories/:id`          | Ẩn nhóm; chặn nếu còn món đang hiển thị 🔒                        | 200 / 400 / 401 / 404 / 409  |
| 11 | GET    | `/api/items`                   | Danh sách món, lọc/tìm kiếm/phân trang                            | 200 / 400                    |
| 12 | GET    | `/api/items/:slug`             | Chi tiết món theo slug                                            | 200 / 404                    |
| 13 | POST   | `/api/items`                   | Thêm món 🔒                                                       | 201 / 400 / 401 / 409        |
| 14 | PUT    | `/api/items/:id`               | Sửa món 🔒                                                        | 200 / 400 / 401 / 404 / 409  |
| 15 | DELETE | `/api/items/:id`               | Ẩn món (xoá mềm) 🔒                                               | 200 / 400 / 401 / 404        |
| 16 | POST   | `/api/contact`                 | Gửi liên hệ, lưu `messages`, mail báo chủ quán                    | 201 / 400 / 429              |
| 17 | POST   | `/api/upload`                  | Tải 1 ảnh JPG/PNG/WebP ≤ 2MB, trả `/uploads/…` 🔒                 | 201 / 400 / 401 / 413        |
| 18 | GET    | `/api/gallery`                 | Thư viện ảnh công khai (hoặc tất cả nếu `includeInactive=true` 🔒) | 200 / 401                    |
| 19 | POST   | `/api/gallery`                 | Thêm ảnh thư viện 🔒                                              | 201 / 400 / 401              |
| 20 | PUT    | `/api/gallery/:id`             | Sửa ảnh, ẩn/hiện lại ảnh 🔒                                       | 200 / 400 / 401 / 404        |
| 21 | DELETE | `/api/gallery/:id`             | Ẩn ảnh (xoá mềm) 🔒                                               | 200 / 400 / 401 / 404        |
| 22 | POST   | `/api/appointments`            | Khách đặt lịch hẹn (chặn trùng giờ 409)                           | 201 / 400 / 409 / 429        |
| 23 | GET    | `/api/appointments`            | Danh sách lịch hẹn, lọc `?status=&date=` 🔒                       | 200 / 400 / 401              |
| 24 | PATCH  | `/api/appointments/:id/status` | Đổi trạng thái lịch hẹn 🔒                                        | 200 / 400 / 401 / 404 / 409  |
| 25 | GET    | `/api/messages`                | Danh sách tin nhắn liên hệ, lọc `isRead`, phân trang 🔒           | 200 / 400 / 401              |
| 26 | GET    | `/api/messages/:id`            | Chi tiết tin nhắn 🔒                                              | 200 / 400 / 401 / 404        |
| 27 | PATCH  | `/api/messages/:id/read`       | Đánh dấu tin nhắn đã đọc 🔒                                       | 200 / 400 / 401 / 404        |
| 28 | DELETE | `/api/messages/:id`            | Xoá vĩnh viễn tin nhắn 🔒                                         | 200 / 400 / 401 / 404        |
| 29 | GET    | `/api/dashboard`               | Tổng quan quản trị: số món, nhóm, tin chưa đọc, 5 tin mới nhất 🔒  | 200 / 401                    |
| 30 | GET    | `/api/settings`                | Cài đặt cơ sở công khai (singleton `main`)                        | 200                          |
| 31 | PUT    | `/api/settings`                | Cập nhật cài đặt cơ sở (validate zod) 🔒                          | 200 / 400 / 401              |

🔒 = cần token từ `POST /api/auth/login`. `includeInactive=true` (xem cả mục đã ẩn) cũng yêu cầu token; không token → `401`.

## 3. Bộ lọc và quy tắc chi tiết

- **`GET /api/items`**: `?category=<id-hoặc-slug>&q=<từ khoá>&page=1&limit=20&includeInactive=true`. Tìm `q` không dấu; mặc định chỉ món đang bán.
- **`GET /api/gallery`**: `?includeInactive=true` trả cả ảnh đã ẩn cho màn quản trị; công khai sắp theo `order`.
- **`GET /api/categories`**: `?includeInactive=true` trả cả nhóm đã ẩn cho màn quản trị.
- **`GET /api/appointments`**: `?status=pending|confirmed|completed|cancelled&date=YYYY-MM-DD`; `date` theo giờ Việt Nam; trùng `date` + `time` với lịch `pending`/`confirmed` trả `409 CONFLICT`.
- **`GET /api/messages`**: `?isRead=true|false&page=1&limit=20` (mới nhất trước; `limit` tối đa 100).
- **`PUT /api/settings`**: nhận cập nhật đầy đủ hoặc một phần; `zalo`/`mapUrl`/`socialLinks` chỉ nhận URL `http(s)://`; `logo` nhận `/...` hoặc `http(s)://`; `openingHours` phải đủ 7 ngày (1 = Thứ 2 … 7 = Chủ nhật) và giờ đóng sau giờ mở khi không nghỉ.
- **`POST /api/contact` / `POST /api/appointments`**: honeypot `website`; rate limit 5 lượt/10 phút/IP; IP chỉ lưu dạng băm SHA-256 kèm salt. Với đặt lịch, `status` luôn do server đặt (`pending`), phản hồi chỉ gồm `{ id, status, date, time }`.
- **`PUT /api/auth/password`**: body `{ currentPassword, newPassword }`; `newPassword` 8–200 ký tự và khác mật khẩu hiện tại; thành công trả `{ token, tokenExpiresIn, user }`.

## 4. Ví dụ

```bash
# Đăng nhập lấy token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nhago.vn","password":"<mật-khẩu>"}'

# Gọi API quản trị
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <token>"

# Gửi liên hệ
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn A","phone":"0901234567","message":"Tôi muốn hỏi giờ mở cửa."}'
```

Định dạng lỗi:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ",
    "details": [{ "field": "phone", "message": "Số điện thoại không hợp lệ" }]
  }
}
```

## 5. Tài liệu liên quan

- `docs/Backend/3.1_Models.md`, `3.2_Models_Noi_dung.md` — cấu trúc dữ liệu.
- `docs/Backend/3.3_API_Items_Categories.md` — chi tiết items/categories.
- `docs/Backend/3.4_Dang_nhap_JWT.md` — đăng nhập, token, đổi mật khẩu.
- `docs/Backend/3.5_Bao_mat.md` — các lớp bảo mật.
- `docs/Backend/5.1_API_Lien_he.md` … `5.6_Log_Loi_Winston.md` — liên hệ, mail, upload, thư viện, đặt lịch, log.
- `docs/Frontend/4.6_Dang_nhap_admin.md` — trang đổi mật khẩu `/admin/doi-mat-khau`.

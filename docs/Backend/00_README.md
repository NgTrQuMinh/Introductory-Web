# Thư mục Backend — Hồ sơ Phase 3 (WBS 3.x)

Tài liệu backend: model, API, xác thực, bảo mật. Mỗi tệp ứng với một việc trong sheet WBS.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `3.1_Models.md` | 3.1 | 4 model `users`, `categories`, `items`, `settings` + slugify + 16 test | ✅ v1.0 |
| `3.2_Models_Noi_dung.md` | 3.2 | 3 model `messages`, `gallery`, `appointments` + validators dùng chung + 13 test | ✅ v1.0 |
| `3.3_API_Items_Categories.md` | 3.3 | 9 endpoint items/categories, zod, phân trang, xoá mềm, `id` thay `_id` + 14 test | ✅ v1.0 |
| `3.4_Dang_nhap_JWT.md` | 3.4 | 3 endpoint auth, JWT 7 ngày, khoá sau 5 lần sai, thu hồi token khi đổi mật khẩu + 43 test | ✅ v1.0 |
| `3.5_Bao_mat.md` | 3.5 | helmet, CORS, rate limit, hpp, xử lý lỗi chung, request id + 19 test | ✅ v1.0 |
| `3.6_Script_Admin.md` | 3.6 | CLI tạo admin, mật khẩu hỏi ẩn + bcrypt, chặn email trùng + 10 test | ✅ v1.0 |
| `5.1_API_Lien_he.md` | 5.1 | `POST /api/contact`: zod, lưu `messages`, honeypot, rate limit 5/10 phút, băm IP + 12 test | ✅ v1.0 |
| `5.2_Mail_Bao_Chu_Quan.md` | 5.2 | Gửi mail báo chủ quán bằng nodemailer: SMTP, reply-to, escape HTML, mail lỗi vẫn lưu tin + 9 test | ✅ v1.0 |
| `5.3_Upload_Anh_Multer.md` | 5.3 | `POST /api/upload`: multer, chỉ admin, jpg/png/webp ≤ 2MB, kiểm chữ ký ảnh, phục vụ `/uploads` + 13 test | ✅ v1.0 |
| `5.4_Thu_Vien_Anh.md` | 5.4 | Thư viện ảnh (F09): `GET/POST/PUT/DELETE /api/gallery`, xoá mềm, trang công khai `/thu-vien` + quản trị `/admin/thu-vien` upload/sắp xếp/ẩn/hiện + 17 test, 19 check CDP | ✅ v1.0 |
| `5.5_Dat_Lich_Hen.md` | 5.5 | Đặt lịch hẹn: `POST/GET /api/appointments`, `PATCH /api/appointments/:id/status`, chặn trùng giờ 409, honeypot + rate limit, `/dat-lich` + `/admin/lich-hen` + 18 test, 25 check CDP | ✅ v1.0 |
| `5.6_Log_Loi_Winston.md` | 5.6 | Ghi log lỗi bằng winston: console + `logs/combined.log` + `logs/error.log` (JSON, xoay vòng), requestLogger thay morgan, `X-Request-Id` khớp log + 8 test, 33 check chạy thật | ✅ v1.0 |
| `6.1_Test_API_Jest_Supertest.md` | 6.1 | Test API bằng Jest + Supertest trên MongoDB trong bộ nhớ: đăng nhập + `/me`, CRUD nhóm/món, form liên hệ + honeypot/mail spy/rate limit + 18 test (tổng 218 test) | ✅ v1.0 |
| `4.8_Quan_Tri_Bo_Sung.md` (ở `docs/Frontend/`) | 4.8 | Bổ sung backend cho F06.4/F06.2/F06.5: `/api/messages` (list/detail/read/delete), `/api/dashboard`, `/api/settings` (GET công khai chỉ trả trường khách dùng + PUT admin, zod đầy đủ) + 9 test API mới (tổng 49 test API sau bổ sung 6.4/7.2) | ✅ v1.0 |
| `6.3_Kiem_Tra_Bao_Mat_Co_Ban.md` | 6.3 | Kiểm tra bảo mật cơ bản bằng HTTP thật trên API dev + Atlas dev: 17/17 endpoint admin không token trả 401, token rác/hết hạn 401, spam liên hệ/đặt lịch 429 ở lượt 6, honeypot không ghi CSDL, khoá đăng nhập, redirect `/admin/*`; bổ sung 9 test API (tổng 227 test) | ✅ v1.0 |
| `7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md` (ở `docs/Triển khai/`) | 7.2 | Cấu hình production (phương án A — 1 service trên Render): Express phục vụ `Client/dist` + SPA fallback (asset có hash cache 1 năm, `index.html`/file khác `no-cache`), `render.yaml` + Persistent Disk `/var/data` (`UPLOAD_DIR=/var/data/uploads`, `TRUST_PROXY=1`), tài liệu xử lý `/uploads` mất khi deploy trên ổ tạm + 10 test API (tổng 49 test API, 249 test) | ✅ v1.0 (chưa deploy thật lên Render — xem giới hạn trong tài liệu) |

## Trạng thái Phase 3

```
3.1 Model users/categories/items/settings   ✅ xong
3.2 Model messages/gallery/appointments     ✅ xong (appointments dùng lại từ 5.5)
3.3 API items + categories + validate zod   ✅ xong
3.4 Đăng nhập admin (JWT) + middleware      ✅ xong (API quản trị đã chặn 401)
3.5 Bảo mật: rate limit, hpp, xử lý lỗi     ✅ xong (105 test, smoke 28/28; log chuyển sang winston từ 5.6)
3.6 Script tạo tài khoản admin              ✅ xong (115 test)
```

**Phase 3 hoàn tất** — backend sẵn sàng cho Phase 4 (giao diện web công khai).

## Phase 5 — tính năng phụ

```
5.1 API liên hệ: POST /api/contact lưu messages   ✅ xong (12 test)
5.2 Mail báo chủ cơ sở bằng nodemailer           ✅ xong (9 test, SMTP thật)
5.3 Upload ảnh: POST /api/upload (multer)        ✅ xong (13 test, ảnh thật hiện trên web)
5.4 Thư viện ảnh: /api/gallery + /thu-vien       ✅ xong (17 test, 19/19 check CDP)
5.5 Đặt lịch hẹn: chặn trùng giờ + admin        ✅ xong (18 test, 25/25 check CDP)
5.6 Ghi log lỗi bằng winston                    ✅ xong (8 test, 33/33 check chạy thật)
```

## Phase 6 — kiểm thử

```
6.1 Test API bằng Jest + Supertest              ✅ xong (18 test API, tổng 218 test)
6.2 Test giao diện thiết bị + danh sách lỗi     ✅ xong phần đo được (máy tính thật Chrome/Edge + mô phỏng mobile, 182 lượt quét sạch; chờ test điện thoại thật — xem docs/Frontend/6.2_Kiem_Thu_Giao_Dien_Thiet_Bi.md)
6.3 Kiểm tra bảo mật cơ bản (API + spam form)  ✅ xong (17/17 endpoint admin không token trả 401, token rác/hết hạn 401; 5 lượt form liên hệ/đặt lịch 201 rồi lượt 6 trả 429; honeypot không ghi CSDL; khoá đăng nhập sau 5 lần sai; `/admin/*` chuyển về `/admin/login`; +9 test API, tổng 227 test — xem docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md)
6.4 Lighthouse mobile + tối ưu ảnh + SEO cơ bản  ✅ xong phần đo được (Lighthouse mobile 3 lượt × 6 trang đạt ngưỡng sau sửa; robots.txt/canonical/OG theo VITE_SITE_URL; cảnh báo contrast; script sharp nén ảnh; middleware compression nén gzip/deflate/br + 3 test API — xem docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md)
6.5 Kiểm thử tổng thể các hạng mục đã triển khai   ✅ xong phần đo được (152/152 check API dev + Atlas dev; audit public/admin/Edge 0 lỗi sau sửa; sửa 3 nhóm lỗi UI S2/S3; 1 mail thử Ethereal; Lighthouse 6/6 trang đạt ngưỡng; dọn sạch dữ liệu [SMOKE65]; còn 1 đề xuất S4 — xem docs/Frontend/6.5_Kiem_Thu_Tong_The.md)
```

## Phase 7 — triển khai

```
7.2 Cấu hình biến môi trường, build và deploy   ✅ xong phần code/cấu hình (phương án A — 1 service Render Web Service + Persistent Disk: Express phục vụ Client/dist + SPA fallback, asset hash immutable/no-cache, render.yaml, TRUST_PROXY=1, UPLOAD_DIR=/var/data/uploads + 10 test API — xem docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md; [giới hạn] chưa deploy thật vì chưa có tài khoản Render/domain/SMTP/Atlas production)
```

## Quy ước

- Tên tệp model: `<số ít>.model.js`; import qua `require('../model')`.
- Mọi thông báo lỗi validation viết bằng tiếng Việt, hiển thị được cho chủ quán.
- Test đơn vị `node:test` đặt trong `Server/test/` (`npm run test:unit`, không cần CSDL).
- Test API Jest + Supertest đặt trong `Server/test-api/*.spec.js` (`npm run test:api`), dùng MongoDB thật trong bộ nhớ qua `mongodb-memory-server` (không cần Atlas). `npm test` chạy cả hai bộ.
- Sai lệch so với `docs/Khảo sát/0.2_Ban_mo_ta_chuc_nang.md` phải ghi rõ lý do trong tài liệu của việc đó.

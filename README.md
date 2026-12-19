# Website giới thiệu Cà phê Nhà Gỗ

Website giới thiệu cơ sở kinh doanh nhỏ: **React 19 (Vite) + Tailwind CSS 4 + Express + MongoDB (Mongoose) + winston**.
Dự án mẫu cho quán cà phê — 6 trang công khai + 1 khu quản trị.

> Tài liệu dự án: `docs/` — khảo sát & hợp đồng (`docs/Khảo sát/`), thiết kế (`docs/Thiết kế/`), ghi chú khởi tạo (`docs/Khởi tạo/`), backend (`docs/Backend/`), frontend (`docs/Frontend/`), triển khai (`docs/Triển khai/`), bàn giao (`docs/Bàn giao/`).

## Yêu cầu

- Node.js ≥ 20 (đang dùng Node 24)
- npm ≥ 10
- Tài khoản MongoDB Atlas (gói M0 miễn phí là đủ)

## Cài đặt

```bash
npm install                 # cài cho cả root, client và server (npm workspaces)

# Tạo file biến môi trường cho server
# Windows PowerShell:
Copy-Item Server/.env.example Server/.env
# macOS/Linux:
cp Server/.env.example Server/.env

# Biến môi trường cho web (chỉnh VITE_API_URL khi deploy)
# Windows PowerShell:
Copy-Item Client/.env.example Client/.env
# macOS/Linux:
cp Client/.env.example Client/.env
```

Mặc định `Client/.env` để `VITE_API_URL=/api` — Vite proxy sang API cổng 5000 nên dev không vướng CORS. Khi triển khai phương án A (1 service — xem mục Triển khai), giữ `/api` vì Express phục vụ cả web lẫn API cùng origin; chỉ đổi thành URL API thật (ví dụ `https://api.nhago.vn/api`) khi tách API khác origin.

`VITE_SITE_URL` (mặc định để trống) là URL công khai của website, dùng cho canonical, `og:url` và sinh `sitemap.xml` lúc build. Chỉ điền khi đã chốt tên miền chính thức (ví dụ `VITE_SITE_URL=https://caphenhago.vn` trong `.env.example` chỉ là ví dụ); để trống thì web không gắn canonical/sitemap giả. Khi có `VITE_SITE_URL`, `npm run build` tự sinh `sitemap.xml` và chèn dòng `Sitemap:` vào `robots.txt`.

Mở `Server/.env` và điền `MONGODB_URI` (chuỗi kết nối Atlas). Để trống thì server vẫn chạy nhưng `/api/health` báo `db: "disconnected"`.

Điền thêm `JWT_SECRET` (bắt buộc ở production) — tạo khoá ngẫu nhiên:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Ở máy phát triển có thể để trống: server dùng khoá tạm và in cảnh báo.

Để gửi mail báo chủ quán khi có tin nhắn mới, điền thêm `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `MAIL_TO` trong `Server/.env`. Thiếu `SMTP_HOST`/`MAIL_TO` thì mail bị bỏ qua nhưng tin vẫn được lưu bình thường — xem `docs/Backend/5.2_Mail_Bao_Chu_Quan.md`.

- Ảnh upload (WBS 5.3) lưu ở `Server/public/uploads` và phục vụ tại `/uploads`. Đổi thư mục bằng `UPLOAD_DIR`, đổi giới hạn 2MB bằng `UPLOAD_MAX_BYTES`; thư mục này nằm trong `.gitignore` nên không commit ảnh thật — xem `docs/Backend/5.3_Upload_Anh_Multer.md`.
- Ảnh thật trước khi đưa lên web (WBS 6.4): nén tay bằng `npm run optimize:images -- <tệp-hoặc-thư-mục> [--out <thư-mục>]` (WebP, rộng ≤ 1600px, ≤ 300KB/ảnh, không ghi đè ảnh gốc); script không tích hợp vào API upload. Chi tiết: `docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md`.

## Chạy

```bash
npm run dev        # chạy song song API (5000) và web (5173)
npm run dev:server # chỉ chạy API
npm run dev:client # chỉ chạy web
```

- Web: <http://localhost:5173>
- API: <http://localhost:5000/api/health>

## Ghi log & tra lỗi

- Server ghi log bằng **winston** (WBS 5.6): console + `Server/logs/combined.log` (mọi mức từ `LOG_LEVEL`) + `Server/logs/error.log` (chỉ lỗi `error`), mỗi dòng JSON, xoay vòng 5 MB × 5 tệp mỗi loại. Thư mục `logs/` nằm trong `.gitignore`, không commit log.
- 4xx ghi `warn`; 5xx và lỗi kết nối CSDL/mail ghi `error` kèm stack; mỗi request có log `http` (`requestId`, method, url, status, durationMs) qua middleware `requestLogger` (thay `morgan`). Mọi response có `X-Request-Id` để đối chiếu log.
- `LOG_LEVEL` mặc định `http` (đặt `info` để bỏ log request); `LOG_DIR` mặc định `logs`; khi `NODE_ENV=test` logger im lặng. Chi tiết: `docs/Backend/5.6_Log_Loi_Winston.md`.

## Giao diện

| Đường dẫn             | Trang                 | Trạng thái                                                                                   |
| --------------------- | --------------------- | -------------------------------------------------------------------------------------------- |
| `/`                   | Trang chủ             | ✅ đầy đủ ở 4.3 (hero, 6 món, giờ, bản đồ)                                                   |
| `/gioi-thieu`         | Giới thiệu quán       | ✅ đầy đủ ở 4.3 (câu chuyện, không gian)                                                     |
| `/menu`               | Menu                  | ✅ đầy đủ ở 4.4 (nhóm + món từ API)                                                          |
| `/thu-vien`           | Thư viện ảnh          | ✅ 5.4: lưới ảnh từ API, xem lớn                                                             |
| `/dat-lich`           | Đặt lịch hẹn          | ✅ 5.5: form, chặn trùng giờ 409                                                             |
| `/lien-he`            | Liên hệ               | ✅ đầy đủ ở 4.5 (bản đồ, giờ, form)                                                          |
| `/admin/login`        | Đăng nhập quản trị    | ✅ đầy đủ ở 4.6 (JWT, khoá 5 lần)                                                            |
| `/admin`              | Tổng quan quản trị    | ✅ 4.6 + 4.8: bắt buộc đăng nhập, dashboard thật (số món/nhóm, tin chưa đọc, 5 tin mới nhất) |
| `/admin/mon`          | Quản lý món           | ✅ 4.7: thêm, sửa, xoá mềm, hiện lại                                                         |
| `/admin/nhom-mon`     | Quản lý nhóm món      | ✅ 4.7: CRUD nhóm, chặn xoá khi còn món                                                      |
| `/admin/thu-vien`     | Quản lý thư viện      | ✅ 5.4: upload, sửa, ẩn mềm, hiện lại                                                        |
| `/admin/lich-hen`     | Quản lý lịch hẹn      | ✅ 5.5: lọc, xác nhận, huỷ, hoàn tất                                                         |
| `/admin/tin-nhan`     | Quản lý tin nhắn      | ✅ 4.8: lọc, xem chi tiết, đánh dấu đã đọc, xoá hẳn                                          |
| `/admin/cai-dat`      | Cài đặt cơ sở         | ✅ 4.8: sửa tên/liên hệ/mạng xã hội/logo/giờ mở cửa, áp dụng toàn web                        |
| `/admin/doi-mat-khau` | Đổi mật khẩu quản trị | ✅ 8.2: tự đổi mật khẩu admin, thu hồi phiên cũ                                              |
| `/admin/*`            | Màn hình quản trị     | 🔒 4.6 chặn truy cập; đủ 7 màn quản lý + đổi mật khẩu                                        |
| `*`                   | 404                   | Đã có                                                                                        |

Web dùng React Router 7, axios (bóc envelope `{ success, data }`, chuẩn hoá lỗi tiếng Việt) và Tailwind 4 theo design tokens trong `docs/Thiết kế/design-tokens.css`.

Mọi trang công khai dùng chung `AppShell`: header dính (logo, menu ngang ở desktop, nút gọi + nút menu ở mobile), `<main>` và footer 4 tầng (địa chỉ, giờ mở cửa, SĐT/Zalo, link nhanh). Menu điện thoại mở dạng drawer từ phải, đóng bằng `Escape`/bấm nền/bấm link và tự đóng khi chuyển trang; `Tab` được giữ trong drawer, focus trả về nút mở khi đóng. `/admin/login` và khu `/admin` cố ý nằm ngoài layout công khai.

Điều hướng khai báo một lần ở `Client/src/config/navigation.js`; thông tin quán công khai được tải từ `GET /api/settings` qua `SiteProvider`/`useSite` (4.8), còn `Client/src/config/site.js` là giá trị dự phòng `[giả định]` khi API lỗi hoặc chưa có dữ liệu thật.

Chi tiết: `docs/Frontend/4.1_Khung_React.md`, `docs/Frontend/4.2_Layout.md`, `docs/Frontend/4.3_Trang_chu_Gioi_thieu.md`, `docs/Frontend/4.4_Trang_Menu.md`, `docs/Frontend/4.5_Trang_Lien_he.md`, `docs/Frontend/4.6_Dang_nhap_admin.md`, `docs/Frontend/4.7_Quan_ly_menu.md` và `docs/Frontend/4.8_Quan_Tri_Bo_Sung.md`.

### Nội dung trang chủ & Giới thiệu

- Trang chủ: hero (3 nút Gọi · Zalo · Chỉ đường), nhãn “Đang mở / Đã đóng” theo giờ máy, 6 món nổi bật lấy từ `GET /api/items?limit=6` (có skeleton, lỗi + Thử lại, danh sách trống), khối giới thiệu ngắn, bảng giờ mở cửa 7 ngày và Google Maps nhúng `loading="lazy"`.
- Giới thiệu: câu chuyện, 3 giá trị, 2 ảnh không gian, 7 tiện ích, CTA.
- Mỗi trang tự đặt `<title>` + meta description qua `usePageMeta` và trả lại khi rời trang.
- Giờ mở cửa, địa chỉ, SĐT, tiện ích, nội dung giới thiệu mặc định nằm trong `Client/src/config/site.js` (giá trị `[giả định]` chờ khách duyệt); web đọc thông tin cơ sở từ `GET /api/settings` (4.8) và rơi về file này nếu API lỗi/chưa có dữ liệu.
- Ảnh trong `Client/public/images/` là **ảnh minh hoạ SVG** (khách chưa giao ảnh). Thay bằng ảnh thật cùng tên và cùng tỉ lệ là xong, không phải sửa JSX.

### Trang Menu

- Nhóm và món lấy từ `GET /api/categories` + `GET /api/items?limit=100`; trang không hard-code tên món hay giá.
- Lọc theo nhóm tại chỗ (tab pill cuộn ngang ở mobile, danh sách dọc bên trái ở desktop); nhóm không có món đang bán thì không hiện.
- Có trạng thái đang tải, lỗi + **Thử lại**, “Quán đang cập nhật thực đơn”.
- Món chưa có ảnh hoặc ảnh lỗi dùng ô placeholder có icon ly; ảnh thật dùng `loading="lazy"`, `object-cover`.
- Giá dạng `25.000đ · ly`; sửa món trong CSDL rồi tải lại là web đổi theo.

### Trang Liên hệ

- Địa chỉ, bản đồ nhúng `loading="lazy"`, giờ mở cửa 7 ngày và số điện thoại/Zalo/email lấy từ `useSite()` (API settings, có dự phòng `config/site.js`).
- Form 4 trường kiểm tra bằng `react-hook-form` + `zod`: tên 2–50, SĐT 8–12 số, email không bắt buộc, nội dung 10–1000; lỗi tiếng Việt hiện sau khi rời ô hoặc bấm gửi.
- Có honeypot chống bot; nút gửi khoá + spinner khi đang gửi; thành công thì thay form bằng khối “Đã gửi tin nhắn!” + nút **Gửi tin khác**.
- Form gọi `POST /api/contact`; API thật (WBS 5.1) kiểm tra lại bằng zod rồi lưu vào collection `messages`, trả `201`.
- Sau khi lưu, server gửi mail báo chủ quán bằng **nodemailer** (WBS 5.2): đúng người nhận `MAIL_TO`, `Reply-To` là email khách nếu có, nội dung khách nhập được escape HTML. Mail lỗi hoặc chưa cấu hình SMTP **không** làm mất tin — API vẫn trả `201`.
- Chống spam: honeypot `website` (bot điền thì giả lập thành công, không ghi CSDL, không gửi mail), rate limit **5 lượt / 10 phút / IP**, IP chỉ lưu dạng SHA-256 kèm salt (không lưu IP thô), `isRead` luôn do server đặt.
- Lỗi `400` gắn đúng ô, `429` báo “Bạn gửi hơi nhanh”; tin đã lưu được đọc và xử lý ở `/admin/tin-nhan` (F06.4, 4.8).

### Trang Thư viện ảnh

- `/thu-vien` lấy ảnh từ `GET /api/gallery` (chỉ ảnh đang hiện, sắp theo `order`); không hard-code ảnh.
- Lưới 1 cột mobile / 2 cột tablet / 3 cột desktop, ảnh 4:3 `loading="lazy"` + chú thích; ảnh lỗi thay bằng ô “Ảnh chưa tải được”.
- Có skeleton đang tải, lỗi + **Thử lại**, trạng thái trống “Thư viện ảnh đang được cập nhật”.
- Bấm ảnh mở hộp xem lớn `<dialog>` (ảnh gốc + chú thích, đóng bằng Escape/bấm nền/nút đóng).
- Menu công khai và footer có thêm mục “Thư viện” (`config/navigation.js`). Trang công khai `/thu-vien` là bổ sung so với sitemap `1.1` gốc vì F09 yêu cầu lưới ảnh công khai — xem `docs/Backend/5.4_Thu_Vien_Anh.md`.

### Trang Đặt lịch hẹn

- `/dat-lich` gửi `POST /api/appointments`: họ tên, SĐT, dịch vụ/mục đích (gợi ý bằng `datalist`), ngày hẹn (hôm nay → +90 ngày theo giờ Việt Nam), giờ `HH:mm`, ghi chú ≤ 500. Lỗi tiếng Việt dưới từng ô; hẹn hôm nay phải sau giờ hiện tại.
- Chặn trùng giờ: cùng ngày + giờ đang có lịch `pending`/`confirmed` → server trả `409 CONFLICT`; form báo “Khung giờ này đã có lịch hẹn.” ngay dưới ô giờ và focus lại ô giờ. Lịch đã huỷ/hoàn tất mở lại khung giờ cho khách khác.
- Thành công thay form bằng khối “Đã gửi yêu cầu đặt lịch!” kèm ngày/giờ + nút **Đặt lịch khác**; chưa gửi mail cho chủ quán (khác form liên hệ).
- Chống spam: honeypot `website` + rate limit **5 lượt / 10 phút / IP** (`RATE_LIMIT_APPOINTMENT_*`); `status` do server quyết định (`pending`), client không tự đặt được; phản hồi chỉ gồm `{ id, status, date, time }`.
- Trang công khai `/dat-lich` và trang quản trị `/admin/lich-hen` là bổ sung ở WBS 5.5 dù `0.1`/`0.2`/`0.3` gốc xếp đặt lịch vào P3 — xem `docs/Backend/5.5_Dat_Lich_Hen.md`.

### Khu quản trị

- `/admin/login` là form thật, gọi `POST /api/auth/login`; token JWT 7 ngày lưu ở `localStorage` (khoá `nhago.token`), không lưu mật khẩu, không đưa token lên URL.
- Chưa đăng nhập mà mở `/admin` hoặc `/admin/...` thì bị chuyển về `/admin/login`; đăng nhập xong quay lại đúng đường dẫn đang định vào.
- Mở lại web khi còn token: `AuthProvider` gọi `GET /api/auth/me` để xác nhận; token hỏng/hết hạn (`401`) thì tự xoá và về đăng nhập. Lỗi mạng thì hiện **Thử lại** chứ không đá ra ngoài oan.
- Bất kỳ API nào trả `401` (token hết hạn/bị thu hồi sau khi đổi mật khẩu) đều tự đăng xuất trong tab hiện tại.
- `/admin/doi-mat-khau` (bổ sung WBS 8.2): chủ quán tự đổi mật khẩu admin — mật khẩu hiện tại, mật khẩu mới ≥ 8 ký tự và khác mật khẩu cũ, nhập lại mật khẩu mới; gọi `PUT /api/auth/password`. Server tăng `tokenVersion` (token cũ ở tab/thiết bị khác bị `401` và tự đăng xuất) rồi trả token mới; client lưu ngay token mới nên phiên hiện tại tiếp tục làm việc. Vào từ mục nav “Đổi mật khẩu” hoặc khối “Bảo mật tài khoản” ở `/admin`.
- Sai mật khẩu 5 lần liên tiếp → server khoá tài khoản 15 phút, trang hiện nguyên văn thông báo kèm số phút còn lại.
- Trang đăng nhập và khu quản trị có `robots: noindex, nofollow`, ngăn máy tìm kiếm lập chỉ mục.
- `/admin` là dashboard thật (4.8, F06.2): gọi `GET /api/dashboard` hiển thị số món, số nhóm, số tin chưa đọc, 5 tin mới nhất (link tới `/admin/tin-nhan`), vẫn giữ thông tin tài khoản/vai trò/lần đăng nhập/phiên và lối tắt quản lý; có trạng thái tải/lỗi/rỗng. Mọi `/admin/*` đã được bảo vệ từ 4.6 nên người lạ không xem được khung quản trị.
- Thanh nav quản trị (Tổng quan · Món · Nhóm món · Thư viện · Lịch hẹn · Tin nhắn · Cài đặt · Đổi mật khẩu) nằm dưới header, mỗi mục cao ≥ 44px, cuộn ngang trên điện thoại và tự đưa tab đang mở vào tầm nhìn.
- `/admin/mon`: danh sách món gồm cả món đang ẩn, tìm không dấu (`tra dao` ra “Trà đào”), lọc theo nhóm/trạng thái, thống kê tổng · đang hiện · đang ẩn. Thêm/sửa trong hộp thoại `<dialog>` (Escape đóng, focus trả về nút mở); lỗi 400 gắn đúng ô, 409 trùng slug hiện trong hộp thoại.
- Xoá món là **xoá mềm**: `DELETE /api/items/:id` đặt `isActive = false`, món biến mất khỏi web công khai nhưng vẫn nằm trong danh sách quản trị với nhãn “Đang ẩn” và nút **Hiện lại**.
- `/admin/nhom-mon`: CRUD nhóm món; slug tự sinh khi tạo và giữ nguyên khi đổi tên; nút xoá bị khoá khi nhóm còn món đang hiển thị (server trả 409 nếu UI lỗi thời), nhóm đã xoá vẫn hiện để bật lại.
- Giá nhập được `25.000` nhưng lưu số nguyên `25000`; mô tả/ảnh để trống vẫn lưu được (gửi chuỗi rỗng). Danh sách tải tối đa 100 món/lần, chưa sửa slug trong UI; ô ảnh ở form món vẫn nhập đường dẫn (chưa có nút chọn tệp — dùng lại `api.uploadImage` như form thư viện khi cần).
- `/admin/thu-vien`: danh sách gồm cả ảnh đang ẩn (`?includeInactive=true`), thống kê tổng · đang hiện · đang ẩn. Thêm/sửa trong hộp thoại: chọn tệp JPG/PNG/WebP ≤ 2MB → gọi `POST /api/upload` (WBS 5.3) rồi tự điền `/uploads/...`; vẫn nhập tay đường dẫn hoặc URL được; có ảnh xem trước, chú thích ≤ 200, thứ tự, checkbox “Đang hiển thị”. **Ẩn ảnh** là xoá mềm (`DELETE /api/gallery/:id`), ảnh vẫn nằm trong danh sách quản trị với nhãn “Đang ẩn” và nút **Hiện lại**; tệp ảnh trên máy chủ không tự xoá.
- `/admin/lich-hen`: danh sách lịch khách gửi (`GET /api/appointments`), thống kê tổng · chờ xác nhận · đã xác nhận · hoàn tất · đã huỷ, lọc trạng thái/ngày tại chỗ. Đổi trạng thái bằng select (`PATCH /api/appointments/:id/status`) lưu ngay; riêng chọn **Đã huỷ** hỏi xác nhận. Mở lại lịch đã huỷ khi khung giờ đã có lịch khác → `409` hiện nguyên văn thông báo, trạng thái cũ giữ nguyên.
- `/admin/tin-nhan` (4.8, F06.4): danh sách tin nhắn từ `GET /api/messages` (lọc chưa đọc/đã đọc, phân trang server), thống kê tổng theo lọc · chưa đọc · trang; xem chi tiết trong hộp thoại (`GET /api/messages/:id`), đánh dấu đã đọc (`PATCH /api/messages/:id/read`, idempotent), xoá vĩnh viễn có hộp xác nhận (`DELETE /api/messages/:id`). Không lộ `ipHash`/`userAgent`.
- `/admin/cai-dat` (4.8, F06.5): form cài đặt cơ sở gọi `GET/PUT /api/settings` — tên quán, khẩu hiệu, giới thiệu, địa chỉ, SĐT, email, Zalo, link bản đồ, Facebook/Instagram, logo (nhập URL hoặc upload qua `POST /api/upload`) và bảng giờ mở cửa 7 ngày (mở/đóng/nghỉ). Client + server validate bằng zod, lỗi 400 gắn đúng ô. Lưu xong gọi `refresh()` của `SiteProvider` nên header/footer/bản đồ/giờ mở cửa trên toàn web công khai cập nhật ngay.

## Dữ liệu mẫu (dev)

Database Atlas thường trống. Nạp menu mẫu từ file khách điền:

```bash
npm run seed:demo
# [seed] 4 nhóm, 11 món mới, 0 món cập nhật (nguồn: menu.csv).
```

- Nguồn: `docs/Khảo sát/0.4_Tai_nguyen/03_Noi_dung/menu.csv`.
- Upsert theo `slug`: chạy lại không nhân đôi, không ghi đè ảnh đã upload.
- Món khách đánh dấu ngừng bán được nạp với `isActive = false` nên không hiện trên web.
- **Chỉ dùng khi phát triển/demo**, không chạy trên dữ liệu thật của quán.

## Tạo tài khoản admin

Chạy một lần sau khi đã cấu hình `MONGODB_URI`:

```bash
npm run create-admin -- --email admin@nhago.vn --name "Chủ quán"
```

Script hỏi mật khẩu **2 lần** và không hiển thị ký tự; mật khẩu được băm bcrypt 12 vòng trước khi lưu (không lưu thô).

- Thêm admin khác: chạy lại với email khác.
- Đăng nhập tại <http://localhost:5173/admin/login> bằng email + mật khẩu vừa tạo. Khu `/admin` chưa có tài khoản nào thì không vào được (đúng thiết kế 4.6).
- Không muốn nhập tay: đặt `ADMIN_PASSWORD` trong môi trường (dùng cho CI).
- `--password` chỉ nên dùng khi thử nhanh — mật khẩu sẽ nằm trong lịch sử shell.
- Xem đầy đủ: `npm run create-admin -- --help` hoặc `docs/Backend/3.6_Script_Admin.md`.

## Bàn giao (WBS 8.1–8.2)

Hồ sơ bàn giao, nghiệm thu và thanh toán đợt cuối nằm trong `docs/Bàn giao/`:

- `00_README.md` — **nội bộ**: danh mục, quy trình bàn giao 7 bước, checklist trước khi ký nghiệm thu (theo DoD `0.2` mục 10), nguyên tắc không ghi mật khẩu/khóa bí mật, mẫu tin nhắn gửi khách.
- `8.1_Huong_Dan_Su_Dung_Admin.md` — **gửi khách**, bản 1 trang: đăng nhập, tự đổi mật khẩu tại `/admin/doi-mat-khau`, dùng các mục quản trị, thao tác thường gặp và xử lý sự cố.
- `8.1_Ho_So_Ban_Giao.md` — **gửi khách**: nơi đặt tên miền/hosting/Atlas/SMTP, tài khoản đứng tên khách, hạn gia hạn, cách lưu biến môi trường (không ghi giá trị bí mật), backup/khôi phục thử, log, hồ sơ bàn giao, thu hồi quyền truy cập tạm thời.
- `8.2_Bien_Ban_Nghiem_Thu.md` — **02 bản để ký**: nghiệm thu theo 15 tiêu chí DoD `0.2` mục 10 (+ xác nhận bàn giao mã nguồn/dữ liệu), đào tạo Điều 6.4, xác nhận khách tự đổi mật khẩu và tự thêm/sửa món, mốc bảo hành 30 ngày.
- `8.2_Bien_Nhan_Thanh_Toan_Dot_Cuoi.md` — **02 bản để ký**: biên nhận đợt cuối 30% = **2.250.000đ** sau khi ký biên bản nghiệm thu (Điều 3, 6, 8, 9).

Mọi thông tin chưa có thật (tên miền, ngày, nơi đặt dịch vụ, mã giao dịch) để `[điền khi bàn giao]`; chưa deploy thật lên Render nên không điền khống. Không ghi mật khẩu/khóa bí mật vào tài liệu/repo.

## Triển khai (WBS 7.2)

Phương án chọn: **A — 1 service trên Render (Web Service Node + Persistent Disk)**. Express phục vụ thêm bản build React `Client/dist` khi `NODE_ENV=production`:

```bash
npm run build   # tạo Client/dist (Vite; đặt VITE_API_URL, VITE_SITE_URL trước khi build)
npm start       # NODE_ENV=production: API + web + SPA fallback trên cùng cổng PORT
```

- Đường dẫn web (không đuôi, trừ `/api` và `/uploads`) trả `index.html` với `Cache-Control: no-cache`; file trong `/assets/` có hash của Vite cache `public, max-age=31536000, immutable`; file không hash (`robots.txt`, ảnh `images/...`) `no-cache`. Ở dev/test Vite vẫn phục vụ giao diện như trước.
- `render.yaml` khai báo Blueprint: `buildCommand: npm ci --include=dev && npm run build` (Vite nằm trong `devDependencies` của `Client` nên phải cài cả gói dev khi build), `startCommand: npm start`, health check `/api/health/ready`, `TRUST_PROXY=1`, `UPLOAD_DIR=/var/data/uploads`, Persistent Disk `nha-go-uploads` mount `/var/data` (1GB). Các bí mật (`MONGODB_URI`, `JWT_SECRET`, `CONTACT_IP_SALT`, `SMTP_*`, `MAIL_TO`, `CORS_ORIGIN`, `VITE_SITE_URL`) điền trên Render Dashboard (`sync: false`), **không commit**.
- **Atlas Network Access trước lần deploy đầu:** thêm IP/CIDR outbound của Render vào Atlas → Network Access **trước khi deploy**; nếu chưa mở, `/api/health/ready` trả `503` và service chưa xanh. Tránh mở `0.0.0.0/0` lâu dài: mọi IP Internet đều chạm được endpoint MongoDB, làm tăng nguy cơ dò mật khẩu/credential stuffing, khai thác lỗ hổng driver/Atlas và DDoS. Nếu buộc phải mở tạm `0.0.0.0/0`, dùng user DB quyền tối thiểu + mật khẩu mạnh + TLS + cảnh báo/audit, rồi thay bằng rule hẹp và xoá rule rộng ngay khi xác định được IP Render.
- **`/uploads` và ổ đĩa tạm:** mặc định ổ đĩa của Render là tạm, ảnh upload mất sau deploy/restart/spin-down (MongoDB chỉ lưu URL `/uploads/...`). Cách xử lý: gắn Persistent Disk tại `/var/data`, đặt `UPLOAD_DIR=/var/data/uploads` (đường dẫn tuyệt đối được giữ nguyên), chỉ chạy **1 instance**, sao lưu định kỳ thư mục upload. Chưa có disk (free tier) thì phải chấp nhận mất ảnh hoặc chuyển sang lưu trữ ngoài (S3/R2/Cloudinary — cần sửa code upload, ngoài phạm vi 7.2).
- **`TRUST_PROXY`:** đặt `1` khi sau 1 proxy (Render); **không đặt `true`** (client giả mạo `X-Forwarded-For` để lách rate limit/băm IP); để trống khi chạy trực tiếp; nếu thêm Cloudflare trước Render thì tăng đúng số hop (ví dụ `2`).
- Chi tiết biến môi trường, quy trình Render, checklist sau deploy, giới hạn và kết quả kiểm chứng local: `docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md` (`[giới hạn]` chưa deploy thật vì chưa có tài khoản Render/domain/SMTP thật).

## Kiểm tra chất lượng

```bash
npm run lint         # ESLint (client + server)
npm run lint:fix
npm test             # test server: node:test (200 test) + Jest API (49 test), không cần Atlas
npm run format       # Prettier ghi đè
npm run format:check # Prettier chỉ kiểm tra
npm run build        # build client ra Client/dist
```

Trước mỗi commit, **husky + lint-staged** tự chạy ESLint/Prettier trên các file đã stage.

- `npm run test:unit --workspace server` — test đơn vị `node:test` trong `Server/test/`, không cần CSDL.
- `npm run test:api --workspace server` — test API bằng **Jest + Supertest** trong `Server/test-api/` (đăng nhập, CRUD nhóm/món, form liên hệ, bảo mật cơ bản + đặt lịch); dùng `mongodb-memory-server` nên không cần MongoDB Atlas, lần chạy đầu có thể cần mạng để tải binary `mongod`. Chi tiết: `docs/Backend/6.1_Test_API_Jest_Supertest.md` và `docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md`.
- Kiểm thử giao diện WBS 6.2 — máy tính thật (Chrome/Edge) + mô phỏng mobile CDP, danh sách lỗi hiển thị và checklist kiểm tra điện thoại thật: `docs/Frontend/6.2_Kiem_Thu_Giao_Dien_Thiet_Bi.md`. Lưu ý: chưa test trên điện thoại thật trong môi trường hiện tại (ghi rõ `[giả định]` trong tài liệu).
- Kiểm tra bảo mật cơ bản WBS 6.3 — gọi API quản trị khi chưa đăng nhập (17/17 endpoint trả 401) và spam 2 form liên hệ/đặt lịch (429 ở lượt 6, honeypot không ghi CSDL), kèm bằng chứng HTTP thật trên API dev + Atlas dev, khoá đăng nhập và redirect `/admin/*`: `docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md`.
- Kiểm thử hiệu năng + SEO cơ bản WBS 6.4 — Lighthouse mobile 3 lượt × 6 trang trước/sau sửa (Performance 0,78→1,00 ở `/thu-vien`; LCP 3,2s→0,76–1,6s ở `/dat-lich`/`/lien-he`; Accessibility 0,96→1,00), `robots.txt` + canonical/OG/Twitter + sitemap theo `VITE_SITE_URL`, kiểm kê ảnh SVG và script `sharp` nén ảnh dùng tay; bổ sung middleware `compression` nén gzip/deflate/br cho JSON API + file tĩnh (3 test API): `docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md`.
- Kiểm thử tổng thể WBS 6.5 — 152/152 check API trên API dev + Atlas dev, audit giao diện public/admin/Edge (0 lỗi sau sửa), sửa 3 nhóm lỗi UI S2/S3 (tràn ngang cài đặt trên mobile, font input file 14px, vùng chạm checkbox/link SĐT), gửi đúng 1 mail thử Ethereal, Lighthouse mobile 6/6 trang đạt ngưỡng và dọn sạch dữ liệu `[SMOKE65]`: `docs/Frontend/6.5_Kiem_Thu_Tong_The.md`.
- Triển khai WBS 7.2 — Express phục vụ `Client/dist` + SPA fallback ở production (asset hash `immutable`, `index.html`/file khác `no-cache`), `render.yaml` (Web Service + Persistent Disk `/var/data`, `UPLOAD_DIR=/var/data/uploads`, `TRUST_PROXY=1`, build `npm ci --include=dev && npm run build` do Vite ở `devDependencies`), 10 test API (`production-static.spec.js`, tổng 49 test API / 249 test); kiểm chứng local chạy `NODE_ENV=production` thật trên cổng 5080; tài liệu ghi rõ cấu hình Atlas Network Access trước lần deploy đầu và đánh đổi khi mở `0.0.0.0/0`; `[giới hạn]` chưa deploy thật lên Render do chưa có tài khoản/domain/SMTP: `docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md`.

## Cấu trúc

```
.
├── Client/                 # React + Vite + Tailwind
│   ├── public/
│   │   └── images/         # ảnh minh hoạ SVG (thay bằng ảnh thật của khách)
│   └── src/
│       ├── auth/           # AuthProvider (phiên JWT), ProtectedRoute, auth-context
│       ├── components/     # AppShell, header/footer, MobileMenu, AdminLayout,
│       │                   # AdminDialog/AdminConfirmDialog/AdminNotice, AdminItemForm,
│       │                   # AdminCategoryForm, AdminGalleryForm, AdminSettingsForm,
│       │                   # AppointmentForm, AppointmentStatusBadge, GalleryGrid,
│       │                   # FeaturedItems, MenuBrowser, MenuItemCard, ContactForm,
│       │                   # OpeningHoursTable, OpeningStatus, LocationMap, AmenityIcon,
│       │                   # BrandLogo, icons
│       ├── config/         # env.js, seo.js (canonical/sitemap), site.js (thông tin quán dự phòng),
│       │                   # navigation.js (menu)
│       ├── hooks/          # usePageMeta.js (title, meta description, canonical, OG/Twitter, robots theo trang),
│       │                   # useAdminCatalogue.js (nạp nhóm + món cho trang quản trị)
│       ├── pages/          # Home, About, Menu, Gallery, Appointment, Contact, AdminLogin,
│       │                   # AdminHome, AdminItems, AdminCategories, AdminGallery,
│       │                   # AdminAppointments, AdminMessages, AdminSettings,
│       │                   # AdminChangePassword, AdminNotFound, NotFound
│       ├── services/       # http.js (axios, token, 401), api.js (hàm gọi API)
│       ├── site/           # SiteProvider.jsx, site-context.js (useSite), site-view.js (map settings → SITE)
│       ├── utils/          # format.js (giá, ngày giờ), openingHours.js, ui.js (lớp ô/nút),
│       │                   # formErrors.js (gắn lỗi 400 vào ô, hỗ trợ đường dẫn lồng),
│       │                   # appointmentStatus.js, ipHash.js (băm IP liên hệ)
│       ├── validation/     # contact.js, appointment.js, login.js, change-password.js,
│       │                   # admin-menu.js, admin-gallery.js, admin-settings.js
│       ├── App.jsx         # router theo sitemap WBS 1.1
│       ├── main.jsx        # nạp font + CSS
│       └── index.css       # Tailwind 4 + @theme từ design tokens
├── Server/                 # Express + Mongoose
│   ├── public/             # file tĩnh (favicon, robots.txt); uploads/ = ảnh thật (gitignore)
│   ├── scripts/            # create-admin.js (CLI tạo admin), seed-demo.js (dữ liệu mẫu)
│   ├── test/               # test đơn vị node:test (không cần CSDL)
│   ├── test-api/           # test API Jest + Supertest (MongoDB trong bộ nhớ)
│   ├── jest.config.js      # cấu hình Jest cho test-api/*.spec.js
│   └── src/
│       ├── config/         # env.js, db.js, logger.js (winston), upload.js (loại ảnh + dung lượng)
│       ├── controller/     # health, auth, item, category, contact, upload, gallery,
│       │                   # appointment, message, dashboard, settings
│       ├── middleware/     # notFound, errorHandler, validate, auth, rateLimit, requestId,
│       │                   # requestLogger, upload, clientStatic (serve Client/dist + SPA fallback)
│       ├── model/          # User, Category, Item, Settings, Message, Gallery, Appointment
│       ├── routes/         # health, auth, item, category, contact, upload, gallery,
│       │                   # appointment, message, dashboard, settings
│       ├── services/       # auth.service.js, item.service.js, category.service.js,
│       │                   # contact.service.js, mail.service.js, upload.service.js,
│       │                   # gallery.service.js, appointment.service.js,
│       │                   # message.service.js, dashboard.service.js, settings.service.js
│       ├── utils/          # ApiError, slugify, validators, token (JWT), ipHash
│       ├── validation/     # schema zod cho auth/item/category/contact/gallery/appointment/
│       │                   # message/settings
│       ├── app.js          # khởi tạo Express
│       └── server.js       # kết nối DB + listen + graceful shutdown
├── scripts/                # optimize-images.mjs (nén ảnh WebP dùng tay bằng sharp, WBS 6.4)
├── docs/                   # hồ sơ dự án theo từng phase WBS (+ docs/Triển khai/ cho 7.2)
├── eslint.config.mjs
├── .prettierrc.json
├── render.yaml             # Render Blueprint: 1 Web Service Node + Persistent Disk (WBS 7.2)
└── package.json            # workspaces + script chung
```

## API hiện có

| Method | Đường dẫn                      | Mô tả                                                             | Kết quả                     |
| ------ | ------------------------------ | ----------------------------------------------------------------- | --------------------------- |
| GET    | `/api`                         | Thông tin API + danh sách endpoint                                | 200                         |
| GET    | `/api/health`                  | Trạng thái server + DB                                            | 200                         |
| GET    | `/api/health/ready`            | Readiness: DB đã sẵn sàng chưa                                    | 200 / 503                   |
| POST   | `/api/auth/login`              | Đăng nhập admin → JWT 7 ngày                                      | 200 / 401 / 429             |
| GET    | `/api/auth/me`                 | Admin của phiên hiện tại 🔒                                       | 200 / 401                   |
| PUT    | `/api/auth/password`           | Đổi mật khẩu, thu hồi token cũ 🔒                                 | 200 / 400                   |
| GET    | `/api/categories`              | Nhóm món đang hiển thị                                            | 200                         |
| POST   | `/api/categories`              | Thêm nhóm 🔒                                                      | 201 / 401                   |
| PUT    | `/api/categories/:id`          | Sửa nhóm 🔒                                                       | 200 / 401                   |
| DELETE | `/api/categories/:id`          | Ẩn nhóm (chặn nếu còn món đang hiển thị) 🔒                       | 200 / 401 / 409             |
| GET    | `/api/items`                   | Danh sách món, lọc/tìm kiếm/phân trang                            | 200                         |
| GET    | `/api/items/:slug`             | Chi tiết món theo slug                                            | 200 / 404                   |
| POST   | `/api/contact`                 | Gửi liên hệ, lưu `messages`, mail báo chủ quán                    | 201 / 400 / 429             |
| POST   | `/api/items`                   | Thêm món 🔒                                                       | 201 / 401                   |
| PUT    | `/api/items/:id`               | Sửa món 🔒                                                        | 200 / 401                   |
| DELETE | `/api/items/:id`               | Ẩn món (xoá mềm) 🔒                                               | 200 / 401                   |
| POST   | `/api/upload`                  | Tải 1 ảnh JPG/PNG/WebP ≤ 2MB, trả `/uploads/…` 🔒                 | 201 / 400 / 401 / 413       |
| GET    | `/api/gallery`                 | Thư viện ảnh công khai (chỉ ảnh đang hiện)                        | 200                         |
| POST   | `/api/gallery`                 | Thêm ảnh thư viện 🔒                                              | 201 / 400 / 401             |
| PUT    | `/api/gallery/:id`             | Sửa ảnh, ẩn/hiện lại ảnh 🔒                                       | 200 / 400 / 401 / 404       |
| DELETE | `/api/gallery/:id`             | Ẩn ảnh (xoá mềm) 🔒                                               | 200 / 401 / 404             |
| POST   | `/api/appointments`            | Khách đặt lịch hẹn (chặn trùng giờ 409)                           | 201 / 400 / 409 / 429       |
| GET    | `/api/appointments`            | Danh sách lịch hẹn, lọc `?status=&date=` 🔒                       | 200 / 400 / 401             |
| PATCH  | `/api/appointments/:id/status` | Đổi trạng thái lịch hẹn 🔒                                        | 200 / 400 / 401 / 404 / 409 |
| GET    | `/api/messages`                | Danh sách tin nhắn liên hệ, lọc `isRead`, phân trang 🔒           | 200 / 400 / 401             |
| GET    | `/api/messages/:id`            | Chi tiết tin nhắn 🔒                                              | 200 / 400 / 401 / 404       |
| PATCH  | `/api/messages/:id/read`       | Đánh dấu tin nhắn đã đọc 🔒                                       | 200 / 400 / 401 / 404       |
| DELETE | `/api/messages/:id`            | Xoá vĩnh viễn tin nhắn 🔒                                         | 200 / 400 / 401 / 404       |
| GET    | `/api/dashboard`               | Tổng quan quản trị: số món, nhóm, tin chưa đọc, 5 tin mới nhất 🔒 | 200 / 401                   |
| GET    | `/api/settings`                | Cài đặt cơ sở công khai (singleton `main`)                        | 200                         |
| PUT    | `/api/settings`                | Cập nhật cài đặt cơ sở (validate zod) 🔒                          | 200 / 400 / 401             |

🔒 = cần header `Authorization: Bearer <token>` từ `POST /api/auth/login` (WBS 3.4).

Bộ lọc `GET /api/items`: `?category=<id-hoặc-slug>&q=<từ khoá>&page=1&limit=20&includeInactive=true`.
`GET /api/gallery?includeInactive=true` trả cả ảnh đã ẩn cho màn quản trị.
`includeInactive=true` (xem cả mục đã ẩn) cũng yêu cầu token; không token → 401.
`GET /api/appointments?status=pending&date=YYYY-MM-DD`: `date` là ngày theo giờ Việt Nam; trùng `date` + `time` với lịch `pending`/`confirmed` trả `409 CONFLICT`.
`GET /api/messages?isRead=true|false&page=1&limit=20` (mới nhất trước; mặc định `limit` tối đa 100). `PUT /api/settings` nhận cập nhật đầy đủ hoặc một phần; `zalo`/`mapUrl`/`socialLinks` chỉ nhận URL `http(s)://`, `logo` nhận `/...` hoặc `http(s)://`, `openingHours` phải đủ 7 ngày (1 = Thứ 2 … 7 = Chủ nhật) và giờ đóng sau giờ mở khi không nghỉ.

Mọi lỗi trả về cùng một định dạng:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

Mỗi response có header `X-Request-Id`; khi báo lỗi, gửi kèm mã này để tra log server.

## Bảo mật

| Lớp                | Đang bật                                                                                                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helmet             | CSP, `nosniff`, `X-Frame-Options`, ẩn `X-Powered-By`                                                                                                                                                                                                             |
| CORS               | Chỉ domain trong `CORS_ORIGIN`; preflight trả 204                                                                                                                                                                                                                |
| Rate limit         | Đăng nhập 10 lượt/15 phút/IP · liên hệ 5 lượt/10 phút/IP · đặt lịch 5 lượt/10 phút/IP · toàn API 600/15 phút (bỏ qua `/health`)                                                                                                                                  |
| HPP                | Tham số trùng tên chỉ giữ giá trị cuối                                                                                                                                                                                                                           |
| Giới hạn body      | JSON/urlencoded ≤ 100KB, tối đa 50 tham số                                                                                                                                                                                                                       |
| Xử lý lỗi          | 4xx tiếng Việt kèm `details`, 5xx ẩn chi tiết; log 4xx/5xx bằng winston kèm request id                                                                                                                                                                           |
| Ghi log            | winston: console + `Server/logs/combined.log` (mọi mức) + `logs/error.log` (chỉ lỗi); JSON lines, xoay vòng 5 MB × 5; không log body/header/mật khẩu; thư mục log không public, đã gitignore                                                                     |
| Mật khẩu           | bcrypt 12 vòng, không trả `passwordHash` ra API                                                                                                                                                                                                                  |
| Mail               | `SMTP_PASS` chỉ ở `.env`, không log/không trả API; escape HTML nội dung khách; timeout 10 giây                                                                                                                                                                   |
| Upload ảnh         | Chỉ admin; whitelist MIME + kiểm chữ ký nhị phân; ≤ 2MB; tên file server sinh (không path traversal)                                                                                                                                                             |
| Thư viện ảnh       | Ghi cần admin; `imageUrl` chỉ nhận `/…` hoặc `http(s)://` (chặn `javascript:`, `data:`); xoá mềm                                                                                                                                                                 |
| Đặt lịch hẹn       | Khách chỉ gửi được thông tin lịch; `status` luôn do server đặt (`pending`); xem/đổi trạng thái cần admin; honeypot + rate limit; ngày hẹn từ hôm nay đến +90 ngày, không nhận giờ đã qua trong ngày                                                              |
| Tin nhắn / cài đặt | Đọc, đánh dấu, xoá tin nhắn và `GET /api/dashboard`, `PUT /api/settings` đều cần đăng nhập; `GET /api/settings` công khai chỉ trả thông tin cơ sở; URL cài đặt chỉ nhận `http(s)://` hoặc `/` nội bộ (chặn `javascript:`/`data:`); không lộ `ipHash`/`userAgent` |

Ngưỡng rate limit đổi được trong `Server/.env` (`RATE_LIMIT_*`). Chi tiết: `docs/Backend/3.5_Bao_mat.md`.

## Lỗi thường gặp

| Lỗi                                  | Nguyên nhân                                                 | Cách xử lý                                                                          |
| ------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `querySrv ECONNREFUSED`              | Node dùng resolver `127.0.0.1` không trả lời truy vấn SRV   | Điền `DNS_SERVERS=1.1.1.1,8.8.8.8` trong `Server/.env`                              |
| `Could not connect to any servers`   | IP chưa được whitelist trên Atlas                           | Atlas → Network Access → thêm IP hiện tại                                           |
| `db: "disconnected"`                 | `MONGODB_URI` trống hoặc sai                                | Kiểm tra lại chuỗi kết nối trong `Server/.env`                                      |
| `401 UNAUTHORIZED` khi gọi API ghi   | Thiếu/hết hạn token hoặc chưa đăng nhập                     | `POST /api/auth/login` rồi gửi `Authorization: Bearer`                              |
| `429 TOO_MANY_REQUESTS`              | Sai mật khẩu 5 lần (khoá tài khoản) hoặc vượt rate limit    | Chờ 15 phút hoặc khởi động lại server (bộ đếm trong RAM)                            |
| `409 Khung giờ này đã có lịch hẹn`   | Đặt trùng ngày + giờ đang có lịch `pending`/`confirmed`     | Chọn giờ/ngày khác; huỷ lịch cũ nếu cần giải phóng khung giờ                        |
| Web báo "Không kết nối được máy chủ" | API chưa chạy hoặc `VITE_API_URL` sai                       | Chạy `npm run dev:server`; sửa `Client/.env` rồi khởi động lại Vite                 |
| Trình duyệt chặn CORS                | Domain web không có trong `CORS_ORIGIN` của server          | Thêm domain vào `Server/.env` rồi khởi động lại server                              |
| Mail báo chủ quán không tới          | Thiếu `SMTP_HOST`/`MAIL_TO`, sai App password (`EAUTH 535`) | Tin vẫn đã lưu; xem `Server/logs/combined.log` (`module=mail`), sửa `Server/.env`   |
| Cần tra lỗi server / lỗi 5xx         | Không rõ nguyên nhân, khách báo mã lỗi                      | Xem `Server/logs/error.log` + `combined.log`, đối chiếu `X-Request-Id` của response |
| Upload báo `400 Chỉ hỗ trợ ảnh…`     | Gửi file không phải JPG/PNG/WebP hoặc sai tên trường        | Dùng đúng trường `image`, đúng 1 file, loại ảnh hợp lệ                              |
| Thêm ảnh báo `400 Đường dẫn ảnh…`    | `imageUrl` trống, không bắt đầu bằng `/`/`http(s)://`       | Chọn tệp để upload hoặc nhập đường dẫn `/uploads/…`, `/images/…`                    |
| Upload báo `413 Ảnh tối đa 2MB`      | Ảnh vượt `UPLOAD_MAX_BYTES`                                 | Nén ảnh hoặc nâng `UPLOAD_MAX_BYTES` trong `Server/.env`                            |
| Ảnh `/uploads/…` trả 404             | Thiếu file trên đĩa hoặc `UPLOAD_DIR` trỏ sai thư mục       | Kiểm tra `UPLOAD_DIR`, file phải nằm trong thư mục đó                               |
| Cổng 5000/5173 đang bận              | Tiến trình cũ chưa tắt                                      | Đổi `PORT` trong `.env` hoặc tắt tiến trình cũ                                      |

## Quy ước

- Server dùng **CommonJS** (`require`), Client dùng **ESM** (`import`).
- Không commit `.env`; mọi biến mới phải thêm vào `Server/.env.example` hoặc `Client/.env.example`.
- Định dạng lỗi API thống nhất `{ success, error: { code, message } }`.
- Gọi API trong component qua `Client/src/services/api.js`, không gọi `fetch`/`axios` trực tiếp.
- API ghi (`POST/PUT/DELETE`) và `includeInactive=true` yêu cầu JWT; token hạn 7 ngày, đổi mật khẩu sẽ thu hồi token cũ.
- Màu/font/ khoảng cách lấy từ `docs/Thiết kế/design-tokens.css`, không hard-code.

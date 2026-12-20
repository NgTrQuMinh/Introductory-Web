# Website giới thiệu Cà phê Nhà Gỗ

[![Node](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Express](https://img.shields.io/badge/express-5-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/mongodb-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
![License](https://img.shields.io/badge/license-Proprietary-red)

Website giới thiệu và quản trị nội dung dành cho cơ sở kinh doanh nhỏ (quán cà phê): **6 trang công khai**, form liên hệ/đặt lịch và **khu quản trị 8 mục**. Chủ cơ sở tự cập nhật món, nhóm món, thư viện ảnh, lịch hẹn, tin nhắn và thông tin quán mà không cần sửa mã nguồn.

Dự án dùng **React 19 (Vite) + Tailwind CSS 4** cho giao diện, **Express 5 + MongoDB (Mongoose)** cho API, triển khai gọn trong **1 service Render** (Express phục vụ cả API lẫn bản build React). Điểm khác biệt so với dựng site bằng nền tảng đóng: dữ liệu và mã nguồn thuộc về khách hàng, không phụ thuộc phí thuê bao hằng tháng, có tài liệu bàn giao – nghiệm thu – bảo hành rõ ràng.

> **Demo:** repo **chưa có bản deploy công khai** (chưa cấu hình Render/domain/Atlas production/SMTP thật). Chạy local theo [Bắt đầu nhanh](#3-bắt-đầu-nhanh); hướng dẫn dùng trang quản trị: [`docs/Bàn giao/8.1_Huong_Dan_Su_Dung_Admin.md`](docs/Bàn%20giao/8.1_Huong_Dan_Su_Dung_Admin.md).

## Lý do làm dự án

Các nền tảng website có sẵn thường thu phí theo tháng, giới hạn tuỳ biến và không cho giữ mã nguồn. Dự án này chọn hướng ngược lại: một website nhẹ, chạy trên hạ tầng giá thấp, toàn bộ mã nguồn và dữ liệu bàn giao cho chủ cơ sở; khu quản trị đủ đơn giản để một người không biết kỹ thuật tự vận hành.

## Trạng thái bảo trì

- Đã hoàn thành phát triển theo WBS 0–8: khảo sát, thiết kế, backend, giao diện công khai, khu quản trị, kiểm thử, cấu hình triển khai và hồ sơ bàn giao.
- Đang trong giai đoạn **bàn giao và bảo hành 30 ngày** kể từ ngày ký nghiệm thu (Điều 8 hợp đồng `0.3`).
- Chưa phát hành bản production chính thức; xem [Giới hạn đã biết](#giới-hạn-đã-biết).

## Ảnh chụp màn hình

Ảnh chụp từ bản build production chạy local với dữ liệu mẫu, viewport desktop 1440×900 và mobile 390×844; chỉ chụp nội dung trang qua CDP, không có thanh địa chỉ và không chứa thông tin khách hàng thật.

### Trang công khai

| Trang chủ (desktop)                                          | Trang chủ (mobile)                                         |
| ------------------------------------------------------------ | ---------------------------------------------------------- |
| ![Trang chủ — desktop](docs/Hinh_Anh/trang-chu-desktop.webp) | ![Trang chủ — mobile](docs/Hinh_Anh/trang-chu-mobile.webp) |

| Menu                                               | Thư viện ảnh                                                   |
| -------------------------------------------------- | -------------------------------------------------------------- |
| ![Menu — desktop](docs/Hinh_Anh/menu-desktop.webp) | ![Thư viện ảnh — desktop](docs/Hinh_Anh/thu-vien-desktop.webp) |

![Đặt lịch hẹn — desktop](docs/Hinh_Anh/dat-lich-desktop.webp)

### Khu quản trị

| Đăng nhập                                                                   | Tổng quan                                                                   |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![Đăng nhập quản trị — desktop](docs/Hinh_Anh/admin-dang-nhap-desktop.webp) | ![Tổng quan quản trị — desktop](docs/Hinh_Anh/admin-tong-quan-desktop.webp) |

![Quản lý món — desktop](docs/Hinh_Anh/admin-mon-desktop.webp)

## Mục lục

- [Ảnh chụp màn hình](#ảnh-chụp-màn-hình)
- [1. Tính năng](#1-tính-năng)
- [2. Kiến trúc và công nghệ](#2-kiến-trúc-và-công-nghệ)
- [3. Bắt đầu nhanh](#3-bắt-đầu-nhanh)
- [4. Cài đặt chi tiết](#4-cài-đặt-chi-tiết)
- [5. Cấu hình](#5-cấu-hình)
- [6. Sử dụng](#6-sử-dụng)
- [7. Kiểm thử và chất lượng](#7-kiểm-thử-và-chất-lượng)
- [8. Triển khai và CI/CD](#8-triển-khai-và-cicd)
- [9. Xử lý sự cố](#9-xử-lý-sự-cố)
- [10. Bảo mật](#10-bảo-mật)
- [11. Lịch sử thay đổi và phiên bản](#11-lịch-sử-thay-đổi-và-phiên-bản)
- [12. Đóng góp](#12-đóng-góp)
- [13. Đội ngũ, bản quyền và liên hệ](#13-đội-ngũ-bản-quyền-và-liên-hệ)

## 1. Tính năng

| Nhóm                   | Tính năng                                                                                                     | Trạng thái                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Trang công khai        | Trang chủ, Giới thiệu, Menu, Thư viện ảnh, Đặt lịch, Liên hệ; responsive, menu mobile, nút Zalo/Gọi/Chỉ đường | ✅ Hoàn thành, đã kiểm thử local  |
| Quản trị nội dung      | Món, nhóm món, thư viện ảnh, lịch hẹn, tin nhắn, cài đặt cơ sở, tổng quan, đổi mật khẩu                       | ✅ Hoàn thành, đã kiểm thử local  |
| Xác thực và phân quyền | Đăng nhập JWT 7 ngày, bảo vệ toàn bộ `/admin/*`, khoá 15 phút sau 5 lần sai, thu hồi token khi đổi mật khẩu   | ✅ Hoàn thành                     |
| Form và chống spam     | Validate zod hai phía, honeypot, rate limit 5 lượt/10 phút/IP, băm IP có salt                                 | ✅ Hoàn thành                     |
| Mail và thông báo      | Gửi mail báo chủ cơ sở khi có tin nhắn mới; mail lỗi không làm mất tin                                        | ✅ Hoàn thành (cần cấu hình SMTP) |
| SEO và hiệu năng       | Meta/canonical/OG theo trang, `sitemap.xml` + `robots.txt` khi có `VITE_SITE_URL`, nén gzip/br, ảnh lazy      | ✅ Hoàn thành                     |
| Vận hành và bàn giao   | Log winston xoay vòng, health check, Render Blueprint, hồ sơ bàn giao/nghiệm thu/thanh toán                   | ✅ Hoàn thành                     |
| Triển khai production  | Render + domain + Atlas production + SMTP thật                                                                | 🚧 Chưa thực hiện                 |

### Trang công khai

| Đường dẫn     | Trang        | Nội dung chính                                                                      |
| ------------- | ------------ | ----------------------------------------------------------------------------------- |
| `/`           | Trang chủ    | Hero, nút Gọi/Zalo/Chỉ đường, trạng thái đang mở, 6 món nổi bật, giờ mở cửa, bản đồ |
| `/gioi-thieu` | Giới thiệu   | Câu chuyện quán, giá trị, không gian, tiện ích, CTA                                 |
| `/menu`       | Menu         | Nhóm và món lấy từ API, lọc theo nhóm, giá và mô tả                                 |
| `/thu-vien`   | Thư viện ảnh | Lưới ảnh từ API, xem lớn bằng `<dialog>`                                            |
| `/dat-lich`   | Đặt lịch hẹn | Chọn dịch vụ/ngày/giờ, chặn trùng khung giờ, honeypot + rate limit                  |
| `/lien-he`    | Liên hệ      | Địa chỉ, bản đồ, giờ mở cửa, form gửi tin (lưu CSDL + mail báo chủ quán)            |
| `*`           | 404          | Trang không tìm thấy                                                                |

### Khu quản trị

| Đường dẫn             | Màn hình         | Chức năng                                                                               |
| --------------------- | ---------------- | --------------------------------------------------------------------------------------- |
| `/admin/login`        | Đăng nhập        | JWT 7 ngày, khoá 5 lần sai/15 phút, không lộ tài khoản                                  |
| `/admin`              | Tổng quan        | Số món/nhóm/tin chưa đọc, 5 tin mới nhất, thông tin phiên, lối tắt                      |
| `/admin/mon`          | Quản lý món      | Thêm/sửa, tìm không dấu, lọc nhóm/trạng thái, xoá mềm và hiện lại                       |
| `/admin/nhom-mon`     | Quản lý nhóm món | CRUD nhóm, chặn xoá khi còn món, bật lại nhóm đã ẩn                                     |
| `/admin/thu-vien`     | Quản lý thư viện | Upload JPG/PNG/WebP ≤ 2MB, chú thích, thứ tự, ẩn/hiện                                   |
| `/admin/lich-hen`     | Quản lý lịch hẹn | Lọc trạng thái/ngày, xác nhận/hoàn tất/huỷ, chặn trùng giờ khi mở lại                   |
| `/admin/tin-nhan`     | Quản lý tin nhắn | Lọc chưa đọc/đã đọc, xem chi tiết, đánh dấu đã đọc, xoá vĩnh viễn                       |
| `/admin/cai-dat`      | Cài đặt cơ sở    | Tên, khẩu hiệu, địa chỉ, SĐT, email, Zalo, bản đồ, mạng xã hội, logo, giờ mở cửa 7 ngày |
| `/admin/doi-mat-khau` | Đổi mật khẩu     | Tự đổi mật khẩu admin, thu hồi phiên cũ, lưu token mới                                  |
| `/admin/*`            | Khác             | Bắt buộc đăng nhập; route lạ hiển thị trang 404 quản trị                                |

### Lộ trình

- Triển khai production trên Render + domain thật + Atlas production + SMTP thật (mốc M6–M7).
- Dọn dữ liệu mẫu theo kế hoạch WBS 7.3 trước khi bàn giao.
- Kiểm thử trên điện thoại thật và đo Lighthouse trên production.
- Bật sao lưu Atlas và khôi phục thử 1 lần trước khi ký nghiệm thu.
- Tuỳ chọn sau bàn giao: lưu ảnh trên S3/R2, đặt lại mật khẩu qua email, Docker/CI.

### Giới hạn đã biết

- **Chưa deploy thật** lên Render/domain/Atlas production/SMTP; cấu hình mới ở mức tài liệu (`docs/Triển khai/7.2...`, có ghi `[giới hạn]`).
- Ảnh trong `Client/public/images/` là **SVG minh hoạ**, chưa phải ảnh thật của quán.
- `Client/src/config/site.js` còn giá trị dự phòng `[giả định]`; WBS 7.3 mới là kế hoạch dọn dữ liệu mẫu.
- Chưa có luồng **quên mật khẩu tự động**; quên mật khẩu phải liên hệ người làm web hoặc tạo lại admin.
- Ảnh upload lưu trên đĩa; nếu không gắn Persistent Disk, ảnh mất sau deploy/restart/spin-down.
- Danh sách món tải tối đa 100 món/lần; chưa sửa slug trên UI; ô ảnh trong form món nhập đường dẫn, chưa có nút chọn tệp.
- Chưa có Docker, GitHub Actions/CI và báo cáo coverage.
- Chưa kiểm thử trên điện thoại thật trong môi trường hiện tại (đã kiểm thử bằng mô phỏng CDP — WBS 6.2).
- Bộ đếm rate limit và khoá đăng nhập lưu trong RAM; khởi động lại server sẽ đặt lại.
- Chỉ có một vai trò `admin`, không phân quyền nhiều cấp.

### Hiệu năng

Theo WBS 6.4 (Lighthouse mobile, 3 lượt × 6 trang trước/sau sửa): 6/6 trang đạt Performance ≥ 80 và SEO ≥ 90; `/thu-vien` tăng Performance 0,78 → 1,00; LCP `/dat-lich` và `/lien-he` giảm còn 0,76–1,6 giây; Accessibility 0,96 → 1,00. API có mục tiêu p95 < 500ms theo `0.2` mục 9. Chi tiết và số đo đầy đủ: [`docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md`](docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md).

## 2. Kiến trúc và công nghệ

### Tech Stack

| Tầng          | Công nghệ                                            | Phiên bản                   |
| ------------- | ---------------------------------------------------- | --------------------------- |
| Frontend      | React, React DOM                                     | 19.3.1                      |
|               | Vite                                                 | 8.4.1                       |
|               | Tailwind CSS                                         | 4.3.5                       |
|               | React Router DOM                                     | 7.18.7                      |
|               | axios, react-hook-form, @hookform/resolvers, zod     | 1.22 / 7.93 / 7.0 / 4.6.7   |
| Backend       | Node.js                                              | ≥ 20 (phát triển trên 24)   |
|               | Express                                              | 5.3.0                       |
|               | Mongoose                                             | 9.13.2                      |
|               | jsonwebtoken, bcryptjs                               | 9.0.3 / 3.0.3               |
|               | multer, nodemailer, winston                          | 2.5 / 10.6 / 3.19           |
|               | helmet, express-rate-limit, hpp, cors, compression   | 8.3 / 8.7 / 0.2 / 2.8 / 1.8 |
| Cơ sở dữ liệu | MongoDB Atlas (gói M0 đủ dùng)                       | —                           |
| Kiểm thử      | `node:test`, Jest, Supertest, mongodb-memory-server  | 30.5 / 7.3 / 12             |
| Công cụ       | ESLint, Prettier, husky, lint-staged, sharp          | 10 / 3.10 / 9 / 17 / 0.35   |
| Hạ tầng       | Render Web Service + Persistent Disk (`render.yaml`) | —                           |

### Sơ đồ kiến trúc

```mermaid
flowchart LR
  B[Trình duyệt<br/>React 19 SPA] -->|HTTPS /api| A[Express 5 API]
  A -->|Mongoose| D[(MongoDB Atlas)]
  A -->|nodemailer / SMTP| M[Email chủ cơ sở]
  A -->|multer| F[(UPLOAD_DIR<br/>/uploads)]
  A -->|NODE_ENV=production| S[Client/dist<br/>SPA fallback]
  S --> B
```

Ở môi trường phát triển, Vite chạy cổng 5173 và proxy `/api` sang Express cổng 5000. Ở production, Express phục vụ `Client/dist`, asset có hash được cache dài hạn, `index.html` và file không hash dùng `no-cache`.

### Cấu trúc thư mục

```text
.
├── Client/                 # React + Vite + Tailwind
│   ├── public/images/      # ảnh minh hoạ SVG (thay bằng ảnh thật của khách)
│   └── src/
│       ├── auth/           # AuthProvider, ProtectedRoute, auth-context
│       ├── components/     # AppShell, header/footer, MobileMenu, AdminLayout,
│       │                   # dialog/form quản trị, form công khai, icons
│       ├── config/         # env.js, seo.js, site.js (dự phòng), navigation.js
│       ├── hooks/          # usePageMeta, useAdminCatalogue
│       ├── pages/          # 6 trang công khai + 9 trang quản trị + 404
│       ├── services/       # http.js (axios, token, 401), api.js
│       ├── site/           # SiteProvider, useSite, map settings → site
│       ├── utils/          # format, openingHours, ui, formErrors, ipHash, ...
│       ├── validation/     # zod: contact, appointment, login, change-password,
│       │                   # admin-menu, admin-gallery, admin-settings
│       ├── App.jsx         # router theo sitemap
│       ├── main.jsx
│       └── index.css       # Tailwind 4 + design tokens
├── Server/                 # Express + Mongoose
│   ├── public/             # file tĩnh; uploads/ = ảnh thật (gitignore)
│   ├── scripts/            # create-admin.js, seed-demo.js
│   ├── test/               # test đơn vị node:test (không cần CSDL)
│   ├── test-api/           # Jest + Supertest (MongoDB trong bộ nhớ)
│   └── src/
│       ├── config/         # env, db, logger, upload
│       ├── controller/     # health, auth, item, category, contact, upload,
│       │                   # gallery, appointment, message, dashboard, settings
│       ├── middleware/     # auth, validate, rateLimit, upload, errorHandler,
│       │                   # requestId, requestLogger, clientStatic, ...
│       ├── model/          # User, Category, Item, Settings, Message, Gallery,
│       │                   # Appointment
│       ├── routes/         # route cho từng nhóm API
│       ├── services/       # logic nghiệp vụ + mail + upload + dashboard
│       ├── utils/          # ApiError, slugify, validators, token, ipHash
│       ├── validation/     # schema zod
│       ├── app.js
│       └── server.js       # kết nối DB, listen, graceful shutdown
├── scripts/                # optimize-images.mjs (nén ảnh WebP bằng sharp)
├── docs/                   # khảo sát, thiết kế, backend, frontend, triển khai,
│                           # bàn giao
├── render.yaml             # Render Blueprint (1 Web Service + Persistent Disk)
├── eslint.config.mjs
├── .prettierrc.json
└── package.json            # npm workspaces + script chung
```

### Quyết định thiết kế

| Quyết định                                      | Lý do                                                                     | Đánh đổi                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1 service Render (Express phục vụ cả web + API) | Cùng origin nên không vướng CORS, một chỗ cấu hình SSL/env, chi phí thấp  | Upload cần Persistent Disk; không scale ngang dễ dàng        |
| React CSR + Vite                                | Đơn giản, build nhanh, SEO cơ bản bằng meta/canonical/sitemap             | SEO phụ thuộc Google; cần Next.js nếu khách yêu cầu SEO mạnh |
| Server CommonJS, Client ESM                     | Theo hệ sinh thái hiện có của Express và Vite                             | Không trộn cú pháp giữa hai workspace                        |
| JWT + `tokenVersion`                            | API stateless, đổi mật khẩu thu hồi được mọi token cũ                     | Không có refresh token; phiên 7 ngày                         |
| Xoá mềm (`isActive`)                            | Giữ dữ liệu, có thể hiện lại món/ảnh/nhóm; tránh mất nội dung do bấm nhầm | Cần lọc `includeInactive` và dọn dữ liệu định kỳ             |
| Ảnh lưu đĩa, DB chỉ lưu URL                     | Nhẹ, không phình MongoDB; phù hợp website nhỏ                             | Phải gắn Persistent Disk và sao lưu thư mục upload           |
| Validate zod ở cả client và server              | Thông báo lỗi tiếng Việt thống nhất, chặn dữ liệu xấu ở tầng API          | Schema cần cập nhật đồng bộ hai phía                         |
| `VITE_SITE_URL` tuỳ chọn                        | Không sinh canonical/sitemap giả khi chưa có domain                       | Phải build lại khi chốt domain                               |

## 3. Bắt đầu nhanh

Yêu cầu tối thiểu: Node.js ≥ 20, npm ≥ 10, Git và một cluster MongoDB Atlas (hoặc MongoDB local).

```bash
npm install
Copy-Item Server/.env.example Server/.env     # macOS/Linux: cp Server/.env.example Server/.env
Copy-Item Client/.env.example Client/.env     # macOS/Linux: cp Client/.env.example Client/.env
# Điền MONGODB_URI trong Server/.env, sau đó:
npm run create-admin -- --email admin@nhago.vn --name "Chủ quán"
npm run dev
```

- Web: <http://localhost:5173>
- API: <http://localhost:5000/api/health>
- Đăng nhập quản trị: <http://localhost:5173/admin/login>
- Dữ liệu mẫu (tuỳ chọn): `npm run seed:demo` — chỉ dùng khi phát triển/demo.

## 4. Cài đặt chi tiết

### Yêu cầu hệ thống

| Công cụ     | Tối thiểu | Kiểm tra        | Ghi chú                                                 |
| ----------- | --------- | --------------- | ------------------------------------------------------- |
| Node.js     | ≥ 20      | `node -v`       | Đang phát triển trên Node 24                            |
| npm         | ≥ 10      | `npm -v`        | Dùng npm workspaces                                     |
| Git         | 2.x       | `git --version` | Cần để clone và tạo nhánh                               |
| MongoDB     | Atlas M0  | —               | Hoặc MongoDB local; cần chuỗi kết nối trong `.env`      |
| Trình duyệt | Hiện đại  | —               | Chrome/Edge desktop, Safari iOS 15+, Chrome Android 10+ |

### Các bước cài đặt

1. **Clone repository**

   ```bash
   git clone https://github.com/NgTrQuMinh/IntroductoryWeb.git
   cd IntroductoryWeb
   ```

2. **Cài dependencies** (một lần cho cả root, Client và Server)

   ```bash
   npm install
   ```

3. **Tạo file môi trường**

   ```bash
   # Windows PowerShell
   Copy-Item Server/.env.example Server/.env
   Copy-Item Client/.env.example Client/.env

   # macOS/Linux
   cp Server/.env.example Server/.env
   cp Client/.env.example Client/.env
   ```

4. **Cấu hình MongoDB Atlas**
   - Tạo cluster M0, user DB quyền tối thiểu và lấy chuỗi `mongodb+srv://...`.
   - Atlas → **Network Access** → thêm IP máy đang dùng (hoặc IP outbound của Render khi deploy).
   - Điền `MONGODB_URI` trong `Server/.env`. Để trống thì server vẫn chạy nhưng `/api/health` báo `db: "disconnected"`.

5. **Tạo tài khoản admin đầu tiên**

   ```bash
   npm run create-admin -- --email admin@nhago.vn --name "Chủ quán"
   ```

   Script hỏi mật khẩu 2 lần, không hiển thị ký tự, băm bcrypt 12 vòng. Có thể đặt `ADMIN_PASSWORD` khi chạy CI; không dùng `--password` trên máy thật vì mật khẩu nằm trong lịch sử shell. Chi tiết: [`docs/Backend/3.6_Script_Admin.md`](docs/Backend/3.6_Script_Admin.md).

6. **Nạp dữ liệu mẫu (tuỳ chọn)**

   ```bash
   npm run seed:demo
   ```

   Nguồn là `docs/Khảo sát/0.4_Tai_nguyen/03_Noi_dung/menu.csv`; upsert theo `slug`, chạy lại không nhân đôi. Chỉ dùng cho dev/demo.

7. **Chạy ứng dụng**

   ```bash
   npm run dev          # API 5000 + web 5173
   npm run dev:server   # chỉ API
   npm run dev:client   # chỉ web
   ```

8. **Chạy kiểu production trên máy**

   ```bash
   npm run build
   npm start            # NODE_ENV=production, Express phục vụ API + Client/dist
   ```

### Docker

Repo **chưa hỗ trợ Docker**: không có `Dockerfile` hay `docker-compose.yml`. Cài trực tiếp bằng Node như trên.

## 5. Cấu hình

Mọi biến môi trường mẫu nằm trong [`Server/.env.example`](Server/.env.example) và [`Client/.env.example`](Client/.env.example). Không commit `.env`; giá trị bí mật production đặt trên bảng điều khiển hosting (Render Dashboard → Environment) hoặc trình quản lý mật khẩu của khách.

### Server (`Server/.env`)

| Biến                               | Bắt buộc          | Mặc định                                  | Mô tả / cách lấy                                                                    |
| ---------------------------------- | ----------------- | ----------------------------------------- | ----------------------------------------------------------------------------------- |
| `NODE_ENV`                         | 🟡                | `development`                             | `production` để phục vụ `Client/dist` và bật các kiểm tra production                |
| `PORT`                             | 🟡                | `5000`                                    | Render tự cấp; chỉ đặt khi chạy VPS/máy tự quản lý                                  |
| `APP_NAME`                         | 🟢                | `Website giới thiệu`                      | Tên hiển thị trong log/API                                                          |
| `LOG_LEVEL`                        | 🟢                | `http`                                    | `error`, `warn`, `info`, `http`, `debug`…; đặt `info` để bớt log request            |
| `LOG_DIR`                          | 🟢                | `logs`                                    | Thư mục log, đã gitignore                                                           |
| `MONGODB_URI`                      | 🔴 (để có CSDL)   | trống                                     | Atlas → Connect → Drivers; trống thì API chạy nhưng DB disconnected                 |
| `CORS_ORIGIN`                      | 🟡                | `http://localhost:5173`                   | Danh sách domain được gọi API, cách nhau dấu phẩy                                   |
| `DNS_SERVERS`                      | 🟢                | trống                                     | Chỉ đặt khi máy không phân giải được `mongodb+srv` (ví dụ `1.1.1.1,8.8.8.8`)        |
| `JWT_SECRET`                       | 🔴 khi production | trống                                     | Tạo bằng `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN`                   | 🟢                | `7d`                                      | Hạn token đăng nhập                                                                 |
| `CONTACT_IP_SALT`                  | 🟡                | trống                                     | Salt băm IP; trống thì dùng `JWT_SECRET`                                            |
| `SMTP_HOST`                        | 🟡                | trống                                     | Thiếu `SMTP_HOST` hoặc `MAIL_TO` thì bỏ qua gửi mail                                |
| `SMTP_PORT`                        | 🟢                | `587`                                     | 587 = STARTTLS, 465 = TLS                                                           |
| `SMTP_SECURE`                      | 🟢                | trống                                     | Trống thì tự bật khi `SMTP_PORT=465`                                                |
| `SMTP_USER` / `SMTP_PASS`          | 🟡                | trống                                     | Với Gmail dùng App password 16 ký tự, không dùng mật khẩu đăng nhập                 |
| `MAIL_FROM`                        | 🟢                | `Website giới thiệu <no-reply@localhost>` | Người gửi hiển thị trong hộp thư chủ quán                                           |
| `MAIL_TO`                          | 🟡                | trống                                     | Hộp thư nhận thông báo; nhiều địa chỉ cách nhau dấu phẩy                            |
| `SMTP_TIMEOUT_MS`                  | 🟢                | `10000`                                   | Thời gian chờ gửi mail                                                              |
| `UPLOAD_DIR`                       | 🟢                | `public/uploads`                          | Đường dẫn tuyệt đối được giữ nguyên; Render đặt `/var/data/uploads`                 |
| `UPLOAD_MAX_BYTES`                 | 🟢                | `2097152` (2MB)                           | Giới hạn mỗi ảnh                                                                    |
| `TRUST_PROXY`                      | 🟡                | trống                                     | Đặt `1` khi sau 1 proxy (Render); **không đặt `true`**                              |
| `RATE_LIMIT_WINDOW_MS`             | 🟢                | `900000`                                  | Cửa sổ rate limit chung (15 phút)                                                   |
| `RATE_LIMIT_LOGIN_MAX`             | 🟢                | `10`                                      | Số lần đăng nhập mỗi IP mỗi cửa sổ                                                  |
| `RATE_LIMIT_CONTACT_WINDOW_MS`     | 🟢                | `600000`                                  | Cửa sổ rate limit form liên hệ                                                      |
| `RATE_LIMIT_CONTACT_MAX`           | 🟢                | `5`                                       | Số lượt liên hệ mỗi IP                                                              |
| `RATE_LIMIT_APPOINTMENT_WINDOW_MS` | 🟢                | `600000`                                  | Cửa sổ rate limit đặt lịch                                                          |
| `RATE_LIMIT_APPOINTMENT_MAX`       | 🟢                | `5`                                       | Số lượt đặt lịch mỗi IP                                                             |
| `RATE_LIMIT_GLOBAL_MAX`            | 🟢                | `600`                                     | Chặn abuse toàn API (bỏ qua `/health`)                                              |

### Client (`Client/.env`)

| Biến            | Bắt buộc | Mặc định        | Mô tả                                                           |
| --------------- | -------- | --------------- | --------------------------------------------------------------- |
| `VITE_API_URL`  | 🔴       | `/api`          | Dev: Vite proxy sang 5000; production 1 service: giữ `/api`     |
| `VITE_APP_NAME` | 🟢       | `Cà phê Nhà Gỗ` | Tên quán trong tiêu đề/trang                                    |
| `VITE_SITE_URL` | 🟢       | trống           | Domain chính thức; đặt trước build để sinh canonical/OG/sitemap |

> `VITE_*` được nhúng lúc build — đổi giá trị phải build lại. Không đặt mật khẩu/khóa bí mật trong biến `VITE_*` vì chúng lộ ở phía trình duyệt.

## 6. Sử dụng

### Trang web công khai

Khách mở trang chủ, xem menu theo nhóm, thư viện ảnh, gửi lịch hẹn hoặc tin nhắn liên hệ. Header dính, menu mobile dạng ngăn kéo, footer có địa chỉ/giờ mở cửa/SĐT/Zalo và nút lên đầu trang. Nội dung lấy từ API nên sửa trong quản trị là web đổi theo.

### Trang quản trị

1. Mở `/admin/login`, đăng nhập bằng email admin đã tạo.
2. **Đổi mật khẩu ngay lần đầu** tại `/admin/doi-mat-khau` (mật khẩu mới ≥ 8 ký tự, khác mật khẩu cũ). Token cũ ở tab/thiết bị khác bị thu hồi.
3. Dùng 8 mục trên thanh nav để quản lý món, nhóm món, thư viện ảnh, lịch hẹn, tin nhắn, cài đặt và tổng quan.
4. Phiên 7 ngày; sai 5 lần liên tiếp bị khoá 15 phút; nút **Đăng xuất** khi dùng máy chung.

Hướng dẫn 1 trang gửi khách: [`docs/Bàn giao/8.1_Huong_Dan_Su_Dung_Admin.md`](docs/Bàn%20giao/8.1_Huong_Dan_Su_Dung_Admin.md). Quy trình bàn giao/nghiệm thu: [`docs/Bàn giao/00_README.md`](docs/Bàn%20giao/00_README.md).

### API

Base URL khi chạy local: `http://localhost:5000/api`. Endpoint ghi và `includeInactive=true` cần header `Authorization: Bearer <token>` lấy từ đăng nhập.

```bash
# Kiểm tra server và CSDL
curl http://localhost:5000/api/health

# 6 món nổi bật
curl "http://localhost:5000/api/items?limit=6"

# Đăng nhập admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nhago.vn","password":"<mật-khẩu>"}'

# Gọi API quản trị bằng token vừa nhận
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <token>"

# Gửi tin nhắn liên hệ
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn A","phone":"0901234567","message":"Tôi muốn hỏi giờ mở cửa."}'
```

| Method | Đường dẫn            | Mô tả                                   | Kết quả         |
| ------ | -------------------- | --------------------------------------- | --------------- |
| GET    | `/api/health`        | Trạng thái server + DB                  | 200             |
| GET    | `/api/items`         | Danh sách món, lọc/tìm kiếm/phân trang  | 200             |
| POST   | `/api/contact`       | Gửi liên hệ, lưu tin, mail báo chủ quán | 201 / 400 / 429 |
| POST   | `/api/auth/login`    | Đăng nhập admin → JWT 7 ngày            | 200 / 401 / 429 |
| GET    | `/api/auth/me`       | Admin của phiên hiện tại 🔒             | 200 / 401       |
| PUT    | `/api/auth/password` | Đổi mật khẩu, thu hồi token cũ 🔒       | 200 / 400       |

**Đầy đủ 31 endpoint, bộ lọc và mã lỗi:** [`docs/Backend/API_Tham_Chieu.md`](docs/Backend/API_Tham_Chieu.md).

Mọi lỗi trả cùng một định dạng:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

Mỗi response có header `X-Request-Id`; gửi kèm mã này khi cần tra log server.

## 7. Kiểm thử và chất lượng

```bash
npm run lint          # ESLint (Client + Server)
npm run lint:fix      # ESLint tự sửa
npm test              # 200 test đơn vị + 52 test API = 252 test
npm run format        # Prettier ghi đè
npm run format:check  # Prettier chỉ kiểm tra
npm run build         # build Client ra Client/dist
```

- **Test đơn vị** — `npm run test:unit --workspace server`: `node:test` trong `Server/test/`, không cần CSDL.
- **Test API** — `npm run test:api --workspace server`: Jest + Supertest trong `Server/test-api/`, dùng `mongodb-memory-server`; lần chạy đầu cần mạng để tải binary `mongod`.
- **Husky + lint-staged** tự chạy ESLint/Prettier trên file đã stage trước mỗi commit.
- **Chưa cấu hình coverage**; số test hiện tại: **252/252 đạt** (200 unit + 52 API).
- Kiểm thử giao diện/thiết bị: [`docs/Frontend/6.2_Kiem_Thu_Giao_Dien_Thiet_Bi.md`](docs/Frontend/6.2_Kiem_Thu_Giao_Dien_Thiet_Bi.md).
- Kiểm thử bảo mật: [`docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md`](docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md).
- Hiệu năng/SEO: [`docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md`](docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md).
- Kiểm thử tổng thể: [`docs/Frontend/6.5_Kiem_Thu_Tong_The.md`](docs/Frontend/6.5_Kiem_Thu_Tong_The.md).

## 8. Triển khai và CI/CD

Phương án chọn: **1 service Render** (Web Service Node + Persistent Disk). Express phục vụ API và bản build React trên cùng cổng.

```bash
npm run build   # đặt VITE_API_URL, VITE_SITE_URL trước khi build
npm start       # NODE_ENV=production: API + web + SPA fallback
```

- `render.yaml` khai báo Blueprint: `buildCommand: npm ci --include=dev && npm run build` (Vite nằm trong devDependencies), `startCommand: npm start`, health check `/api/health/ready`, `TRUST_PROXY=1`, `UPLOAD_DIR=/var/data/uploads`, Persistent Disk `nha-go-uploads` mount `/var/data`.
- Bí mật (`MONGODB_URI`, `JWT_SECRET`, `CONTACT_IP_SALT`, `SMTP_*`, `MAIL_TO`, `CORS_ORIGIN`, `VITE_SITE_URL`) điền trên Render Dashboard với `sync: false`; **không commit**.
- **Atlas Network Access:** thêm IP/CIDR outbound của Render **trước khi deploy**; chưa mở thì `/api/health/ready` trả `503`. Không mở `0.0.0.0/0` lâu dài.
- **Upload:** ổ đĩa mặc định của Render là tạm; phải gắn Persistent Disk và chỉ chạy 1 instance, đồng thời sao lưu định kỳ thư mục upload.
- **`TRUST_PROXY`:** đặt `1` khi sau 1 proxy; không đặt `true` để tránh giả mạo `X-Forwarded-For`.
- Chi tiết đầy đủ và checklist sau deploy: [`docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md`](docs/Triển%20khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md).

**CI/CD:** repo **chưa có GitHub Actions** hay pipeline CI/CD; chất lượng được chặn cục bộ bằng husky + lint-staged và các lệnh ở mục 7. Khi bổ sung CI, tối thiểu nên chạy `npm ci`, `npm run lint`, `npm test`, `npm run build`.

## 9. Xử lý sự cố

| Lỗi                                  | Nguyên nhân                                                 | Cách xử lý                                                                          |
| ------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `querySrv ECONNREFUSED`              | Node dùng resolver `127.0.0.1` không trả lời truy vấn SRV   | Điền `DNS_SERVERS=1.1.1.1,8.8.8.8` trong `Server/.env`                              |
| `Could not connect to any servers`   | IP chưa được whitelist trên Atlas                           | Atlas → Network Access → thêm IP hiện tại                                           |
| `db: "disconnected"`                 | `MONGODB_URI` trống hoặc sai                                | Kiểm tra lại chuỗi kết nối trong `Server/.env`                                      |
| Không đăng nhập được `/admin`        | Chưa có tài khoản admin hoặc sai mật khẩu                   | Chạy `npm run create-admin`; sai 5 lần thì chờ 15 phút                              |
| `401 UNAUTHORIZED` khi gọi API ghi   | Thiếu/hết hạn token hoặc token bị thu hồi sau đổi mật khẩu  | Đăng nhập lại; `POST /api/auth/login` rồi gửi `Authorization: Bearer`               |
| Bị đăng xuất sau khi đổi mật khẩu    | `tokenVersion` tăng, token cũ bị thu hồi                    | Đăng nhập lại bằng mật khẩu mới; tab hiện tại đã lưu token mới                      |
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

## 10. Bảo mật

| Lớp                | Đang bật                                                                                                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helmet             | CSP, `nosniff`, `X-Frame-Options`, ẩn `X-Powered-By`                                                                                                                                                                                                             |
| CORS               | Chỉ domain trong `CORS_ORIGIN`; preflight trả 204                                                                                                                                                                                                                |
| Rate limit         | Đăng nhập 10 lượt/15 phút/IP · liên hệ 5 lượt/10 phút/IP · đặt lịch 5 lượt/10 phút/IP · toàn API 600/15 phút (bỏ qua `/health`)                                                                                                                                  |
| HPP                | Tham số trùng tên chỉ giữ giá trị cuối                                                                                                                                                                                                                           |
| Giới hạn body      | JSON/urlencoded ≤ 100KB, tối đa 50 tham số                                                                                                                                                                                                                       |
| Xử lý lỗi          | 4xx tiếng Việt kèm `details`, 5xx ẩn chi tiết; log 4xx/5xx bằng winston kèm request id                                                                                                                                                                           |
| Ghi log            | winston: console + `Server/logs/combined.log` (mọi mức) + `logs/error.log` (chỉ lỗi); JSON lines, xoay vòng 5 MB × 5; không log body/header/mật khẩu; thư mục log không public, đã gitignore                                                                     |
| Mật khẩu           | bcrypt 12 vòng, không trả `passwordHash` ra API; đổi mật khẩu thu hồi token cũ                                                                                                                                                                                   |
| Mail               | `SMTP_PASS` chỉ ở `.env`, không log/không trả API; escape HTML nội dung khách; timeout 10 giây                                                                                                                                                                   |
| Upload ảnh         | Chỉ admin; whitelist MIME + kiểm chữ ký nhị phân; ≤ 2MB; tên file server sinh (không path traversal)                                                                                                                                                             |
| Thư viện ảnh       | Ghi cần admin; `imageUrl` chỉ nhận `/…` hoặc `http(s)://` (chặn `javascript:`, `data:`); xoá mềm                                                                                                                                                                 |
| Đặt lịch hẹn       | Khách chỉ gửi được thông tin lịch; `status` luôn do server đặt (`pending`); xem/đổi trạng thái cần admin; honeypot + rate limit; ngày hẹn từ hôm nay đến +90 ngày, không nhận giờ đã qua trong ngày                                                              |
| Tin nhắn / cài đặt | Đọc, đánh dấu, xoá tin nhắn và `GET /api/dashboard`, `PUT /api/settings` đều cần đăng nhập; `GET /api/settings` công khai chỉ trả thông tin cơ sở; URL cài đặt chỉ nhận `http(s)://` hoặc `/` nội bộ (chặn `javascript:`/`data:`); không lộ `ipHash`/`userAgent` |

Ngưỡng rate limit đổi được trong `Server/.env` (`RATE_LIMIT_*`). Chi tiết: [`docs/Backend/3.5_Bao_mat.md`](docs/Backend/3.5_Bao_mat.md) và [`docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md`](docs/Backend/6.3_Kiem_Tra_Bao_Mat_Co_Ban.md).

**Báo lỗ hổng:** gửi thông tin qua kênh hỗ trợ ở mục 13, không tạo issue công khai chứa chi tiết khai thác hoặc dữ liệu khách hàng.

## 11. Lịch sử thay đổi và phiên bản

| Giai đoạn | Nội dung chính                                                                               |
| --------- | -------------------------------------------------------------------------------------------- |
| WBS 0–2   | Khảo sát, chốt phạm vi, báo giá/hợp đồng, thiết kế sitemap/nhận diện, khởi tạo dự án         |
| WBS 3     | Model, API nền, đăng nhập JWT, bảo mật, script tạo admin                                     |
| WBS 4     | Giao diện công khai, đăng nhập admin, CRUD món/nhóm, dashboard, tin nhắn, cài đặt            |
| WBS 5     | Form liên hệ + mail, upload ảnh, thư viện ảnh, đặt lịch hẹn, log winston                     |
| WBS 6     | Test API/đơn vị, kiểm thử giao diện, bảo mật, hiệu năng/SEO, kiểm thử tổng thể               |
| WBS 7     | Cấu hình build/deploy Render, Express phục vụ SPA, kế hoạch dọn dữ liệu mẫu                  |
| WBS 8     | Trang đổi mật khẩu admin, hồ sơ bàn giao, biên bản nghiệm thu, biên nhận thanh toán đợt cuối |

**Phiên bản:** `0.1.0` (theo `package.json`), dự án private, chưa phát hành release chính thức. Dự án theo SemVer khi có phát hành: `MAJOR` khi thay đổi phá vỡ API/CSDL, `MINOR` khi thêm tính năng tương thích, `PATCH` khi sửa lỗi.

**Nâng cấp:** sao lưu Atlas trước, `git pull`, `npm install`, đối chiếu `.env.example` để bổ sung biến mới, chạy `npm test`, `npm run build`, rồi khởi động lại. Chưa có framework migration; thay đổi schema cần script chuyển đổi riêng và sao lưu dữ liệu. `seed:demo` là upsert theo `slug`, chạy lại an toàn nhưng chỉ dùng cho dev/demo.

## 12. Đóng góp

Repo dùng quy ước sau (chưa có file `CONTRIBUTING.md` riêng):

- **Nhánh:** `feature/<wbs>-mo-ta`, `fix/<mo-ta>`, `docs/<mo-ta>`; tách từ `main` mới nhất.
- **Commit:** Conventional Commits, mô tả tiếng Việt không dấu, ví dụ `feat(admin): them trang doi mat khau`; mỗi commit một việc.
- **Trước khi push:** chạy `npm run lint`, `npm test`, `npm run format:check`; không commit `.env`, log, ảnh upload hay dữ liệu khách.
- **Stage:** chỉ thêm đúng tệp đã sửa; không dùng `git add .` khi working tree còn tệp không liên quan.
- **Pull request:** mô tả phạm vi, cách kiểm chứng, ảnh chụp nếu là giao diện; không tự ý sửa file WBS `.xlsx` hoặc tài liệu bàn giao đã ký.
- **Bảo mật:** không đưa mật khẩu, khóa bí mật, chuỗi kết nối CSDL hoặc thông tin khách vào mã nguồn, commit hay issue.

## 13. Đội ngũ, bản quyền và liên hệ

- **Tác giả / người làm web:** Ng Tr Quang Minh.
- **Bản quyền:** Mã nguồn thuộc quyền sở hữu của Bên A (khách hàng/chủ cơ sở) theo hợp đồng dịch vụ sau khi thanh toán đủ; **không phải mã nguồn mở**. Không cấp phép sao chép, phân phối hoặc sử dụng lại ngoài phạm vi hợp đồng.
- **Liên hệ hỗ trợ:** theo thông tin trong [`docs/Bàn giao/8.1_Ho_So_Ban_Giao.md`](docs/Bàn%20giao/8.1_Ho_So_Ban_Giao.md) (điền khi bàn giao). Bảo hành **30 ngày** kể từ ngày ký nghiệm thu; hết bảo hành cần hợp đồng bảo trì riêng.

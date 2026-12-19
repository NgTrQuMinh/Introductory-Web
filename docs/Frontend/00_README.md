# Thư mục Frontend — hồ sơ Phase 4 (WBS 4.x)

Tài liệu giao diện web công khai và kiểm thử giao diện. Mỗi tệp ứng với một việc trong sheet WBS.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `4.1_Khung_React.md` | 4.1 | Router 5 route, axios + biến môi trường, Tailwind theo design tokens | ✅ v1.0 |
| `4.2_Layout.md` | 4.2 | Header dính, footer 4 tầng, drawer menu mobile, layout dùng chung + 40 check CDP | ✅ v1.0 |
| `4.3_Trang_chu_Gioi_thieu.md` | 4.3 | Trang chủ + Giới thiệu hoàn chỉnh: hero, món từ API, giờ mở cửa 7 ngày, bản đồ lazy, SEO từng trang, 4 ảnh minh hoạ | ✅ v1.0 |
| `4.4_Trang_Menu.md` | 4.4 | Trang Menu từ API: tabs nhóm, lọc tại chỗ, thẻ món, nhóm rỗng ẩn, ảnh lazy + placeholder, 41 check CDP | ✅ v1.0 |
| `4.5_Trang_Lien_he.md` | 4.5 | Trang Liên hệ: bản đồ + giờ mở cửa, form react-hook-form + zod, lỗi tiếng Việt, honeypot, 55 check CDP | ✅ v1.0 |
| `4.6_Dang_nhap_admin.md` | 4.6 | Đăng nhập quản trị + bảo vệ `/admin/*`: JWT thật, khôi phục phiên, 401 tự đăng xuất, khoá 5 lần, 60 check CDP; bổ sung 8.2: trang `/admin/doi-mat-khau` + 3 test API | ✅ v1.1 |
| `4.7_Quan_ly_menu.md` | 4.7 | Admin CRUD món/nhóm món: danh sách + tìm/lọc, hộp thoại thêm/sửa, xoá mềm + hiện lại, chặn xoá nhóm còn món, 48 check CDP | ✅ v1.0 |
| `4.8_Quan_Tri_Bo_Sung.md` | 4.8 | Bổ sung quản trị F06.2/F06.4/F06.5: tin nhắn (lọc, chi tiết, đã đọc, xoá), dashboard thật, cài đặt cơ sở (form + logo + giờ mở cửa) và `SiteProvider` áp dụng toàn web; API messages/dashboard/settings + 9 test API (GET settings chỉ trả trường khách dùng, logo `/uploads/` hoặc http(s)) | ✅ v1.0 (UI thật và luồng end-to-end đã kiểm chứng ở 6.5) |
| `6.2_Kiem_Thu_Giao_Dien_Thiet_Bi.md` | 6.2 | Kiểm thử giao diện trên máy tính thật (Chrome/Edge) + mô phỏng mobile CDP: 182 lượt quét, danh sách lỗi hiển thị (4 lỗi sửa + 1 phòng ngừa), checklist kiểm tra điện thoại thật | ✅ v1.0 (chờ xác nhận trên điện thoại thật) |
| `6.4_Kiem_Thu_Hieu_Nang_Seo.md` | 6.4 | Lighthouse mobile 3 lượt × 6 trang trước/sau sửa: Performance 0,78→1,00, LCP 3,2s→0,76–1,6s, Accessibility 0,96→1,00, SEO 1,00; `robots.txt`/canonical/OG/Twitter/sitemap theo `VITE_SITE_URL`; kiểm kê ảnh và script `sharp` nén ảnh dùng tay; middleware `compression` (gzip/deflate/br, 3 test API) | ✅ v1.1 (giới hạn SPA/tên miền/ảnh thật ghi trong tài liệu) |
| `6.5_Kiem_Thu_Tong_The.md` | 6.5 | Kiểm thử tổng thể 3.x–6.4 + 4.8 trên API dev/Atlas dev + production preview: 152/152 check API, audit public/admin/Edge 0 lỗi sau sửa, 3 nhóm lỗi UI S2/S3 đã sửa (tràn ngang settings mobile, font input file, vùng chạm), 1 mail thử Ethereal đúng 1 lần, Lighthouse 6/6 trang đạt ngưỡng, dọn sạch dữ liệu `[SMOKE65]`; còn 1 đề xuất S4 | ✅ v1.0 (chi tiết giới hạn ở mục 6 tài liệu) |

## Trạng thái Phase 4

```
4.1 Khung React: router, axios, Tailwind, env API       ✅ xong
4.2 Header, footer, layout responsive                   ✅ xong (40/40 check)
4.3 Trang chủ + Giới thiệu (2 trang hoàn chỉnh)         ✅ xong (44/44 check)
4.4 Trang Menu / Dịch vụ lấy dữ liệu từ API             ✅ xong (41/41 check)
4.5 Trang Liên hệ: form + react-hook-form + zod         ✅ xong (55/55 check)
4.6 Đăng nhập admin + bảo vệ route (JWT)                ✅ xong (60/60 check)
4.7 Trang admin quản lý món / nhóm món (CRUD)           ✅ xong (48/48 check)
```

## Phase 6 — kiểm thử

```
6.2 Kiểm thử giao diện máy tính thật + mô phỏng mobile  ✅ xong phần đo được (máy tính thật Chrome/Edge + mô phỏng 320–1920px, 182 lượt sạch lỗi; còn chờ test trên điện thoại thật, xem checklist trong tài liệu)
6.4 Lighthouse mobile + tối ưu ảnh + SEO cơ bản       ✅ xong phần đo được (6 trang đạt Performance 0,98–1,00 · Accessibility 1,00 · SEO 1,00 · LCP < 3s; ảnh hiện tại là SVG, script sharp đã kiểm chứng bằng ảnh mẫu; middleware compression nén gzip API/file tĩnh, 3 test API; tên miền/ảnh thật chưa có — xem docs/Frontend/6.4_Kiem_Thu_Hieu_Nang_Seo.md)
6.5 Kiểm thử tổng thể các hạng mục đã triển khai     ✅ xong phần đo được (152/152 check API, audit public/admin/Edge 0 lỗi sau sửa, 3 nhóm lỗi UI S2/S3 đã sửa, 1 mail thử Ethereal, Lighthouse 6/6 trang đạt ngưỡng, dữ liệu [SMOKE65] đã dọn sạch; còn 1 đề xuất S4; nhánh 4.8 đã merge — xem docs/Frontend/6.5_Kiem_Thu_Tong_The.md)
```

## Quy ước

- Mã nguồn trong `Client/src/`; trang ở `pages/`, thành phần dùng lại ở `components/`.
- Điều hướng khai báo một lần ở `Client/src/config/navigation.js`; thông tin quán công khai đọc từ `GET /api/settings` qua `SiteProvider`/`useSite` (4.8).
- Nội dung dài (câu chuyện, tiện ích, giờ mở cửa) cũng nằm trong `config/site.js` để thay bằng `settings` sau này mà không sửa JSX.
- Màu/font/khoảng cách lấy từ `@theme` trong `Client/src/index.css` (nguồn: `docs/Thiết kế/design-tokens.css`).
- Gọi API qua `services/api.js`, không gọi `fetch`/`axios` trực tiếp trong component.
- Khu quản trị (`/admin/*`, từ 4.6) đi qua `ProtectedRoute` + `AuthProvider`; thiếu token thì chuyển `/admin/login`, API nào trả `401` thì tự đăng xuất. Đăng nhập sai 5 lần bị khoá 15 phút (server quyết định).
- Trang Menu lấy nhóm/món từ API (4.4); thêm/sửa món trong CSDL rồi tải lại là web đổi theo, không hard-code tên món/giá.
- Ảnh trong `Client/public/images/` hiện là **ảnh minh hoạ SVG**; thay bằng ảnh thật cùng tên/tỉ lệ khi khách giao file. Món chưa có ảnh dùng ô placeholder có icon ly.
- Dữ liệu menu mẫu nạp bằng `npm run seed:demo` (đọc `menu.csv` của khách); đây là công cụ dev, không dùng production.
- Biến môi trường mới phải thêm vào `Client/.env.example`.
- Tên tệp tài liệu không dấu; nội dung và giao diện dùng tiếng Việt.

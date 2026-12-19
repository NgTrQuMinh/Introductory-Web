# Thư mục Triển khai — hồ sơ Phase 7 (WBS 7.x)

Tài liệu cấu hình môi trường, build và triển khai production.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md` | 7.2 | Phương án A (1 service): Express phục vụ `Client/dist` + SPA fallback, cache asset có hash, `render.yaml` (Render Web Service + Persistent Disk, build `npm ci --include=dev`), biến môi trường production, cấu hình Atlas Network Access trước lần deploy đầu (kèm đánh đổi khi mở `0.0.0.0/0`), xử lý `/uploads` trên ổ đĩa tạm, `TRUST_PROXY`, checklist deploy và kết quả kiểm chứng local | ✅ v1.1 (chưa deploy thật lên Render — xem giới hạn trong tài liệu) |
| `7.3_Ke_Hoach_Don_Du_Lieu_Mau.md` | 7.3 (đề xuất) | Kế hoạch WBS riêng “Dọn dữ liệu mẫu”: fallback trung tính, một nguồn tên thương hiệu, rà dữ liệu Atlas dev, đề xuất đưa `amenities`/`story`/`space`/`values` vào settings | 📋 Kế hoạch — chưa thực thi |

## Quy ước

- Không commit `.env`, `Client/dist`, ảnh upload hay bất kỳ giá trị bí mật thật (`MONGODB_URI`, `JWT_SECRET`, `SMTP_PASS`, `CONTACT_IP_SALT`...).
- Biến môi trường mới phải bổ sung vào `Server/.env.example` hoặc `Client/.env.example` kèm chú thích.
- Tên tệp tài liệu không dấu; nội dung và giao diện bằng tiếng Việt.

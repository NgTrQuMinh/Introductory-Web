# Thư mục Triển khai — hồ sơ Phase 7 (WBS 7.x)

Tài liệu cấu hình môi trường, build và triển khai production.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md` | 7.2 | Phương án A (1 service): Express phục vụ `Client/dist` + SPA fallback, cache asset có hash, `render.yaml` (Render Web Service + Persistent Disk), biến môi trường production, xử lý `/uploads` trên ổ đĩa tạm, `TRUST_PROXY`, checklist deploy và kết quả kiểm chứng local | ✅ v1.0 (chưa deploy thật lên Render — xem giới hạn trong tài liệu) |

## Quy ước

- Không commit `.env`, `Client/dist`, ảnh upload hay bất kỳ giá trị bí mật thật (`MONGODB_URI`, `JWT_SECRET`, `SMTP_PASS`, `CONTACT_IP_SALT`...).
- Biến môi trường mới phải bổ sung vào `Server/.env.example` hoặc `Client/.env.example` kèm chú thích.
- Tên tệp tài liệu không dấu; nội dung và giao diện bằng tiếng Việt.

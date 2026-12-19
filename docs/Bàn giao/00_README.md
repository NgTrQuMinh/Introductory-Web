# Thư mục Bàn giao — hồ sơ bàn giao, nghiệm thu & thanh toán đợt cuối (WBS 8.1–8.2)

**Mã việc:** WBS 8.1 (hướng dẫn chủ cơ sở dùng trang admin) · WBS 8.2 (gửi tài liệu, khách tự đổi mật khẩu admin, nghiệm thu, nhận thanh toán đợt cuối)
**Căn cứ:** `docs/Khảo sát/0.2_Ban_mo_ta_chuc_nang.md` mục 10 (Definition of Done) · `docs/Khảo sát/0.3_Bao_gia_va_hop_dong.md` Điều 2, 3, 6, 8, 9 và Phần D · `docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md`
**Ngày lập:** 19/12/2026
**Trạng thái:** ✅ Đã soạn khung tài liệu (mọi dữ liệu chưa có thật ghi `[điền khi bàn giao]`; chưa ký, chưa nhận thanh toán đợt cuối).

> **Quan trọng:** tại thời điểm lập tài liệu, repo **chưa deploy thật lên Render**, chưa có tên miền/Atlas production/SMTP thật (xem `7.2` mục 8). Vì vậy toàn bộ URL, tên miền, ngày tháng, nơi đặt dịch vụ, hạn gia hạn, mã giao dịch… để trống bằng `[điền khi bàn giao]` và **chỉ được điền sau khi kiểm chứng thật**. Không đánh dấu ☑ cho mục chưa kiểm chứng.

---

## 1. Danh mục tệp

| Tệp | Việc WBS | Gửi ai | Nội dung |
|---|---|---|---|
| `00_README.md` | 8.1–8.2 | **Nội bộ** — không gửi khách | Danh mục, quy trình bàn giao, checklist trước khi ký, nguyên tắc bảo mật, mẫu tin nhắn gửi khách |
| `8.1_Huong_Dan_Su_Dung_Admin.md` | 8.1 | **Gửi khách** (bản 1 trang) | Hướng dẫn chủ cơ sở đăng nhập, tự đổi mật khẩu, dùng 8 mục quản trị và thao tác thường gặp |
| `8.1_Ho_So_Ban_Giao.md` | 8.1–8.2 | **Gửi khách** kèm hồ sơ | Nơi đặt domain/hosting/Atlas/SMTP, tài khoản đứng tên khách, hạn gia hạn, backup/khôi phục thử, log, bàn giao mã nguồn, thu hồi quyền tạm thời |
| `8.2_Bien_Ban_Nghiem_Thu.md` | 8.2 | **Gửi khách ký** (02 bản) | Biên bản nghiệm thu theo đủ 16 tiêu chí DoD `0.2` mục 10, xác nhận đào tạo, tự đổi mật khẩu, tự thêm/sửa món, mốc bảo hành 30 ngày |
| `8.2_Bien_Nhan_Thanh_Toan_Dot_Cuoi.md` | 8.2 | **Gửi khách ký** (02 bản) | Biên nhận đợt cuối **30% = 2.250.000đ** (Hai triệu hai trăm năm mươi nghìn đồng) sau khi ký biên bản nghiệm thu |

## 2. Nguyên tắc bảo mật (bắt buộc)

1. **Không ghi mật khẩu, mã OTP, khóa bí mật, API key, chuỗi kết nối CSDL hay số tài khoản ngân hàng thật vào tài liệu/repo** (kể cả trong ảnh chụp màn hình đính kèm).
2. Tài liệu bàn giao chỉ ghi **email admin** và **thời điểm khách tự đổi mật khẩu** — không ghi mật khẩu admin (Điều 6.2, `0.3` Phần D mục 2).
3. Khi cần cấp quyền tạm thời cho người làm web (Render, Atlas, GitHub, email/domain…), dùng quyền tối thiểu, ghi lại **thời điểm cấp** và **thời điểm thu hồi**, sau đó xoá khỏi thành viên/thu hồi token/đổi mật khẩu tài khoản dùng chung.
4. Giá trị bí mật production chỉ đặt trên bảng điều khiển nhà cung cấp (ví dụ Render Dashboard → Environment) hoặc trình quản lý mật khẩu của khách; không dán vào `8.1_Ho_So_Ban_Giao.md`.
5. Khách phải **tự đổi mật khẩu admin** sau khi nhận tài khoản (trang `/admin/doi-mat-khau`), không giao mật khẩu cố định dùng lâu dài.

## 3. Quy trình bàn giao (7 bước)

1. **Kiểm tra trước bàn giao trên production thật** — đối chiếu checklist mục 4 dưới đây; lưu bằng chứng (ảnh chụp, URL, log, báo cáo Lighthouse) vào hồ sơ nội bộ.
2. **Điền hồ sơ bàn giao** — thay toàn bộ `[điền khi bàn giao]` trong `8.1_Ho_So_Ban_Giao.md` bằng thông tin thật; rà soát không có mật khẩu/khóa bí mật nào bị ghi vào.
3. **Gửi tài liệu cho khách** — gửi `8.1_Huong_Dan_Su_Dung_Admin.md` và `8.1_Ho_So_Ban_Giao.md` qua kênh đã thống nhất (Zalo/email); không gửi mật khẩu kèm tài liệu công khai.
4. **Buổi hướng dẫn sử dụng (Điều 6.4)** — tối thiểu 01 buổi trực tiếp hoặc online có ghi hình; dùng bản 1 trang để hướng dẫn. Trong buổi:
   - khách **tự đổi mật khẩu admin** tại `/admin/doi-mat-khau` (ghi ngày giờ vào biên bản; không ghi mật khẩu);
   - khách **tự thêm/sửa thử 01 món** và kiểm tra món hiện trên trang công khai;
   - kiểm tra cùng khách phiên cũ trên thiết bị/tab khác bị đăng xuất sau khi đổi mật khẩu.
5. **Thu hồi quyền truy cập tạm thời** — ghi ngày giờ thu hồi vào `8.1_Ho_So_Ban_Giao.md`; xác nhận khách đã đổi mật khẩu các tài khoản dùng chung (nếu có).
6. **Ký biên bản nghiệm thu** — chỉ ký `8.2_Bien_Ban_Nghiem_Thu.md` khi **tất cả** mục DoD `0.2` mục 10 đạt và đã kiểm chứng thật; lập 02 bản, mỗi bên giữ 01 bản. Mốc bảo hành 30 ngày tính từ ngày ký.
7. **Thu thanh toán đợt cuối & bàn giao đủ** — sau khi ký nghiệm thu, thu **2.250.000đ** (30% giá trị hợp đồng 7.500.000đ) và ký `8.2_Bien_Nhan_Thanh_Toan_Dot_Cuoi.md`; bàn giao mã nguồn, dữ liệu, tài khoản theo Điều 6.3 và Điều 9; lưu bằng chứng chuyển khoản. Cập nhật ngày thực tế vào `docs/WBS_Website_Gioi_Thieu.xlsx` (việc này không tự động trong repo).

## 4. Checklist trước khi ký nghiệm thu (theo DoD `0.2` mục 10)

Chỉ đánh dấu ☑ sau khi đã kiểm tra trên **production thật**; ghi ngày, người kiểm tra và bằng chứng lưu ở đâu.

- [ ] 4 trang công khai hiển thị đúng trên iPhone/Android thật và máy tính
- [ ] Menu lấy dữ liệu thật từ API; sửa trong admin thì web công khai đổi theo
- [ ] Form liên hệ gửi được, có bản ghi trong admin và có mail tới chủ cơ sở
- [ ] Đăng nhập admin hoạt động; API quản trị bị chặn khi chưa đăng nhập (`401`)
- [ ] Đổi mật khẩu admin được, phiên cũ bị đăng xuất (đã thử qua `/admin/doi-mat-khau`)
- [ ] Upload ảnh chặn file sai loại và file > 2MB
- [ ] Giờ mở cửa, địa chỉ, SĐT, bản đồ khớp thông tin khách cung cấp
- [ ] Không có mật khẩu/khóa bí mật trong mã nguồn đã bàn giao (`Server/.env`, `Client/.env` không commit; không có secret trong lịch sử repo/bản zip)
- [ ] Có HTTPS, domain truy cập được, `sitemap.xml` và `robots.txt` trả về đúng
- [ ] Lighthouse mobile: Performance ≥ 80, SEO ≥ 90 (ghi lại số đo thực tế)
- [ ] Có sao lưu Atlas và đã khôi phục thử thành công 01 lần (ghi ngày, người thực hiện, bằng chứng)
- [ ] Có log lỗi khi chạy thật (kiểm tra log 4xx/5xx trên Render/stdout hoặc file log)
- [ ] Tài liệu bàn giao đủ: tài khoản admin (email, không ghi mật khẩu), hướng dẫn sử dụng 1 trang, nơi đặt domain/hosting, hạn gia hạn
- [ ] Khách đã tự thao tác thử thêm/sửa 01 món dưới hướng dẫn
- [ ] Biên bản nghiệm thu được ký; thanh toán đợt cuối (2.250.000đ) được ghi nhận đúng Điều 3

> Ghi chú kèm `[điền khi bàn giao]` cho từng mục đã kiểm: ngày kiểm, người kiểm, bằng chứng (đường dẫn ảnh/log) — có thể ghi trực tiếp vào cột “Bằng chứng / ghi chú” của `8.2_Bien_Ban_Nghiem_Thu.md`.

## 5. Mẫu tin nhắn gửi khách (Zalo/email)

> Chào anh/chị, em gửi tài liệu bàn giao website gồm: (1) Hướng dẫn sử dụng trang quản trị 1 trang, (2) Hồ sơ bàn giao (nơi đặt tên miền/hosting/Atlas, hạn gia hạn, tài khoản admin, backup), (3) Biên bản nghiệm thu và (4) Biên nhận thanh toán đợt cuối.
>
> Anh/chị vui lòng: mở `https://[điền khi bàn giao]/admin/login`, đăng nhập bằng email `[điền khi bàn giao]`, **tự đổi mật khẩu** tại mục “Đổi mật khẩu” (không gửi mật khẩu qua tin nhắn), sau đó thử thêm hoặc sửa 01 món để xem thay đổi trên website. Hai bên kiểm tra đủ các mục nghiệm thu và ký biên bản; đợt thanh toán cuối là **2.250.000đ (30%)** theo hợp đồng, thực hiện sau khi ký nghiệm thu. Có vướng mắc gì anh/chị nhắn em tại `[điền khi bàn giao]` để hỗ trợ trong thời gian bảo hành 30 ngày.

Ghi chú khi gửi:

- Không đính kèm mật khẩu trong cùng tin nhắn/tài liệu; nếu phải gửi thông tin đăng nhập ban đầu, dùng kênh riêng và yêu cầu đổi ngay.
- Ghi lại ngày giờ gửi tài liệu, ngày giờ đào tạo, ngày giờ khách đổi mật khẩu, ngày giờ thu hồi quyền tạm thời và ngày ký biên bản vào hồ sơ nội bộ.

## 6. Tài liệu liên quan

- `docs/Khảo sát/0.2_Ban_mo_ta_chuc_nang.md` — mục 10 tiêu chí nghiệm thu (Definition of Done).
- `docs/Khảo sát/0.3_Bao_gia_va_hop_dong.md` — Điều 2 (mốc M7), Điều 3 (đợt 3: 30% = 2.250.000đ), Điều 6 (bàn giao, đào tạo), Điều 8 (bảo hành 30 ngày), Điều 9 (sở hữu trí tuệ), Phần D (lưu ý không giữ mật khẩu khách).
- `docs/Backend/3.6_Script_Admin.md` — tạo tài khoản admin bằng `npm run create-admin`.
- `docs/Frontend/4.6_Dang_nhap_admin.md` — mục 10: trang đổi mật khẩu `/admin/doi-mat-khau`.
- `docs/Triển khai/7.2_Cau_Hinh_Moi_Truong_Build_Deploy.md` — biến môi trường, Render Blueprint, Atlas Network Access, uploads Persistent Disk, checklist sau deploy.
- `docs/Triển khai/7.3_Ke_Hoach_Don_Du_Lieu_Mau.md` — kế hoạch dọn dữ liệu mẫu (chưa thực thi).

> Các biên bản/biên nhận trong thư mục này là **mẫu tham khảo** để hai bên điền và ký; không phải tư vấn pháp lý. Với hợp đồng giá trị lớn hoặc khách doanh nghiệp, nên nhờ người có chuyên môn rà soát.

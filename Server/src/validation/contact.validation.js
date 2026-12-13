const { z } = require('zod');
const { EMAIL_RE } = require('../utils/validators');

/**
 * Hợp đồng `POST /api/contact` (WBS 5.1), khớp form Liên hệ 4.5 và model `messages` (3.2):
 * tên 2–50, SĐT 8–12 số, email không bắt buộc, nội dung 10–1000.
 *
 * `website` là honeypot (0.2 F05): người thật không thấy ô này nên không bao giờ gửi.
 * Nhận mọi kiểu để bot gửi gì cũng không bị 400 — controller lặng lẽ bỏ qua.
 *
 * Các trường `isRead`, `ipHash`, `userAgent` do server tự quyết định; zod bỏ mọi trường lạ
 * nên client không thể đặt `isRead: true` hay giả `ipHash`.
 */

const PHONE_CHARS_RE = /^[0-9+\s().-]+$/;

const countDigits = (value) => String(value).replace(/\D/g, '').length;

const contactCreateSchema = z.object({
  name: z
    .string({ error: 'Họ tên là bắt buộc' })
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập họ tên.' });
      } else if (value.length < 2) {
        ctx.addIssue({ code: 'custom', message: 'Họ tên cần ít nhất 2 ký tự.' });
      } else if (value.length > 50) {
        ctx.addIssue({ code: 'custom', message: 'Họ tên tối đa 50 ký tự.' });
      }
    }),

  phone: z
    .string({ error: 'Số điện thoại là bắt buộc' })
    .trim()
    .superRefine((value, ctx) => {
      const digits = countDigits(value);
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập số điện thoại.' });
      } else if (!PHONE_CHARS_RE.test(value) || digits < 8 || digits > 12) {
        ctx.addIssue({ code: 'custom', message: 'Số điện thoại chưa đúng (8–12 số).' });
      }
    }),

  email: z
    .string({ error: 'Email phải là chuỗi' })
    .trim()
    .superRefine((value, ctx) => {
      if (value.length > 254) {
        ctx.addIssue({ code: 'custom', message: 'Email tối đa 254 ký tự.' });
      } else if (value && !EMAIL_RE.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Email chưa đúng định dạng.' });
      }
    }),

  content: z
    .string({ error: 'Nội dung là bắt buộc' })
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập nội dung.' });
      } else if (value.length < 10) {
        ctx.addIssue({ code: 'custom', message: 'Nội dung cần ít nhất 10 ký tự.' });
      } else if (value.length > 1000) {
        ctx.addIssue({ code: 'custom', message: 'Nội dung tối đa 1000 ký tự.' });
      }
    }),

  // Honeypot: nhận mọi kiểu, controller chỉ cần biết "có giá trị hay không".
  website: z.unknown().optional(),
});

module.exports = { contactCreateSchema };

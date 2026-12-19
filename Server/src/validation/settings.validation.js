const { z } = require('zod');
const { EMAIL_RE, TIME_RE } = require('../utils/validators');

const PHONE_CHARS_RE = /^[0-9+\s().-]+$/;
const HTTP_URL_RE = /^https?:\/\/[^\s]+$/i;
const LOGO_UPLOAD_RE = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

function isAllowedLogo(value) {
  if (!value) return true;
  if (HTTP_URL_RE.test(value)) return true;
  if (!value.startsWith('/uploads/') || value.includes('..') || value.includes('\\')) {
    return false;
  }
  return LOGO_UPLOAD_RE.test(value);
}

const text = (max, maxMessage) =>
  z.string({ error: 'Giá trị phải là chuỗi' }).trim().max(max, maxMessage);

const httpUrlOrEmpty = (max, label) =>
  text(max, `${label} tối đa ${max} ký tự`).refine((value) => !value || HTTP_URL_RE.test(value), {
    message: `${label} phải là URL bắt đầu bằng http:// hoặc https://`,
  });

const timeField = (label) =>
  z
    .string({ error: `${label} là bắt buộc` })
    .trim()
    .regex(TIME_RE, `${label} phải có dạng HH:mm`);

/**
 * Hợp đồng cài đặt cơ sở (F06.5, WBS 4.8) — khớp model `settings` (3.1).
 * Chặn `javascript:`/`data:` ở các trường được gắn vào href/src; chỉ nhận đúng
 * 7 dòng giờ mở cửa (day 1 = Thứ 2 … 7 = Chủ nhật), mỗi thứ một lần.
 */
const openingHourSchema = z
  .object({
    day: z.coerce
      .number({ error: 'Thứ phải là số' })
      .int('Thứ phải là số nguyên')
      .min(1, 'Thứ phải từ 1 (Thứ 2) đến 7 (Chủ nhật)')
      .max(7, 'Thứ phải từ 1 (Thứ 2) đến 7 (Chủ nhật)'),
    open: timeField('Giờ mở cửa'),
    close: timeField('Giờ đóng cửa'),
    closed: z.boolean({ error: 'closed phải là true hoặc false' }),
  })
  .superRefine((value, ctx) => {
    if (!value.closed && TIME_RE.test(value.open) && TIME_RE.test(value.close)) {
      if (value.close <= value.open) {
        ctx.addIssue({
          code: 'custom',
          path: ['close'],
          message: 'Giờ đóng cửa phải sau giờ mở cửa',
        });
      }
    }
  });

const openingHoursSchema = z
  .array(openingHourSchema, { error: 'Giờ mở cửa phải là danh sách' })
  .length(7, 'Giờ mở cửa phải gồm đủ 7 ngày từ Thứ 2 đến Chủ nhật')
  .superRefine((hours, ctx) => {
    const days = hours.map((hour) => hour.day);
    if (new Set(days).size !== days.length) {
      ctx.addIssue({
        code: 'custom',
        path: [],
        message: 'Mỗi thứ chỉ được xuất hiện một lần trong giờ mở cửa',
      });
    }
    if (![1, 2, 3, 4, 5, 6, 7].every((day) => days.includes(day))) {
      ctx.addIssue({
        code: 'custom',
        path: [],
        message: 'Giờ mở cửa phải có đủ các ngày từ Thứ 2 (1) đến Chủ nhật (7)',
      });
    }
  });

const settingsFields = {
  businessName: z
    .string({ error: 'Tên quán là bắt buộc' })
    .trim()
    .min(1, 'Tên quán là bắt buộc')
    .max(120, 'Tên quán tối đa 120 ký tự'),
  tagline: text(160, 'Khẩu hiệu tối đa 160 ký tự').optional(),
  about: text(5000, 'Nội dung giới thiệu tối đa 5000 ký tự').optional(),
  address: text(255, 'Địa chỉ tối đa 255 ký tự').optional(),
  phone: text(20, 'Số điện thoại tối đa 20 ký tự')
    .refine(
      (value) => {
        if (!value) return true;
        if (!PHONE_CHARS_RE.test(value)) return false;
        const digits = value.replace(/\D/g, '').length;
        return digits >= 8 && digits <= 12;
      },
      { message: 'Số điện thoại chưa đúng (8–12 số)' },
    )
    .optional(),
  email: text(254, 'Email tối đa 254 ký tự')
    .refine((value) => !value || EMAIL_RE.test(value), { message: 'Email không hợp lệ' })
    .optional(),
  zalo: httpUrlOrEmpty(255, 'Link Zalo').optional(),
  openingHours: openingHoursSchema.optional(),
  mapUrl: httpUrlOrEmpty(500, 'Link bản đồ').optional(),
  socialLinks: z
    .object({
      facebook: httpUrlOrEmpty(255, 'Link Facebook').optional(),
      instagram: httpUrlOrEmpty(255, 'Link Instagram').optional(),
    })
    .optional(),
  logo: text(500, 'Đường dẫn logo tối đa 500 ký tự')
    .refine((value) => !value || isAllowedLogo(value), {
      message: 'Đường dẫn logo phải bắt đầu bằng /uploads/ (không chứa ..) hoặc http(s)://',
    })
    .optional(),
};

const settingsUpdateSchema = z
  .object(settingsFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật',
  });

module.exports = { settingsUpdateSchema };

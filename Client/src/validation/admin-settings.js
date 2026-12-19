import { z } from 'zod';

import { SITE as FALLBACK_SITE } from '../config/site.js';

/**
 * Kiểm tra form cài đặt cơ sở ở client (F06.5, WBS 4.8).
 * Quy tắc bám `Server/src/validation/settings.validation.js`: tên quán bắt buộc,
 * URL chỉ nhận http(s), logo chỉ nhận /uploads/ hoặc http(s), giờ mở cửa đủ 7 ngày
 * và giờ đóng sau giờ mở.
 */

export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const HTTP_URL_RE = /^https?:\/\/[^\s]+$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_RE = /^[0-9+\s().-]+$/;
const LOGO_UPLOAD_RE = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

function isAllowedLogo(value) {
  if (!value) return true;
  if (HTTP_URL_RE.test(value)) return true;
  if (!value.startsWith('/uploads/') || value.includes('..') || value.includes('\\')) {
    return false;
  }
  return LOGO_UPLOAD_RE.test(value);
}

export const DAY_LABELS = {
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
  7: 'Chủ nhật',
};

const DEFAULT_MODEL_BUSINESS_NAME = 'Cơ sở kinh doanh';

const optionalText = (max, message) => z.string().trim().max(max, message);

const httpUrlField = (max, label) =>
  optionalText(max, `${label} tối đa ${max} ký tự.`).refine(
    (value) => !value || HTTP_URL_RE.test(value),
    `${label} phải bắt đầu bằng http:// hoặc https://.`,
  );

const openingHourSchema = z.object({
  day: z.number().int().min(1).max(7),
  open: z.string(),
  close: z.string(),
  closed: z.boolean(),
});

export const settingsFormSchema = z.object({
  businessName: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập tên quán.' });
      else if (value.length > 120) {
        ctx.addIssue({ code: 'custom', message: 'Tên quán tối đa 120 ký tự.' });
      }
    }),
  tagline: optionalText(160, 'Khẩu hiệu tối đa 160 ký tự.'),
  about: optionalText(5000, 'Nội dung giới thiệu tối đa 5000 ký tự.'),
  address: optionalText(255, 'Địa chỉ tối đa 255 ký tự.'),
  phone: optionalText(20, 'Số điện thoại tối đa 20 ký tự.').refine((value) => {
    if (!value) return true;
    if (!PHONE_CHARS_RE.test(value)) return false;
    const digits = value.replace(/\D/g, '').length;
    return digits >= 8 && digits <= 12;
  }, 'Số điện thoại chưa đúng (8–12 số).'),
  email: optionalText(254, 'Email tối đa 254 ký tự.').refine(
    (value) => !value || EMAIL_RE.test(value),
    'Email chưa đúng định dạng.',
  ),
  zalo: httpUrlField(255, 'Link Zalo'),
  mapUrl: httpUrlField(500, 'Link bản đồ'),
  logo: optionalText(500, 'Đường dẫn logo tối đa 500 ký tự.').refine(
    (value) => !value || isAllowedLogo(value),
    'Đường dẫn logo phải bắt đầu bằng /uploads/ (không chứa ..) hoặc http(s)://.',
  ),
  socialLinks: z.object({
    facebook: httpUrlField(255, 'Link Facebook'),
    instagram: httpUrlField(255, 'Link Instagram'),
  }),
  openingHours: z.array(openingHourSchema).superRefine((rows, ctx) => {
    if (rows.length !== 7) {
      ctx.addIssue({
        code: 'custom',
        path: [],
        message: 'Giờ mở cửa phải gồm đủ 7 ngày từ Thứ 2 đến Chủ nhật.',
      });
      return;
    }
    rows.forEach((row, index) => {
      if (row.closed) return;
      const openValid = TIME_RE.test(row.open);
      const closeValid = TIME_RE.test(row.close);
      if (!openValid) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'open'],
          message: 'Giờ mở cửa phải có dạng HH:mm.',
        });
      }
      if (!closeValid) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'close'],
          message: 'Giờ đóng cửa phải có dạng HH:mm.',
        });
      }
      if (openValid && closeValid && row.close <= row.open) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'close'],
          message: 'Giờ đóng cửa phải sau giờ mở cửa.',
        });
      }
    });
  }),
});

/** Dữ liệu form ban đầu từ bản ghi settings (hoặc dữ liệu mẫu khi CSDL còn mặc định). */
export function toSettingsFormValues(settings) {
  const source = settings && typeof settings === 'object' ? settings : {};
  const untouched = !source.businessName || source.businessName === DEFAULT_MODEL_BUSINESS_NAME;
  const pick = (value, fallback) => {
    const text = typeof value === 'string' ? value : '';
    if (text) return text;
    return untouched ? fallback : '';
  };

  const hoursByDay = new Map(
    (Array.isArray(source.openingHours) ? source.openingHours : []).map((entry) => [
      Number(entry.day),
      entry,
    ]),
  );
  const openingHours = [1, 2, 3, 4, 5, 6, 7].map((day) => {
    const entry = hoursByDay.get(day);
    return {
      day,
      open: entry?.open ?? '07:00',
      close: entry?.close ?? '22:00',
      closed: Boolean(entry?.closed),
    };
  });

  return {
    businessName: untouched ? FALLBACK_SITE.name : pick(source.businessName, FALLBACK_SITE.name),
    tagline: pick(source.tagline, FALLBACK_SITE.tagline),
    about: pick(source.about, FALLBACK_SITE.about.intro),
    address: pick(source.address, FALLBACK_SITE.address.text),
    phone: pick(source.phone, FALLBACK_SITE.phone.display),
    email: pick(source.email, FALLBACK_SITE.email),
    zalo: pick(source.zalo, FALLBACK_SITE.zalo),
    mapUrl: pick(source.mapUrl, FALLBACK_SITE.address.mapUrl),
    logo: pick(source.logo, ''),
    socialLinks: {
      facebook: pick(source.socialLinks?.facebook, FALLBACK_SITE.social.facebook),
      instagram: pick(source.socialLinks?.instagram, ''),
    },
    openingHours,
  };
}

/** Chuẩn hoá dữ liệu form thành body PUT /api/settings. */
export function toSettingsPayload(values) {
  return {
    businessName: values.businessName.trim(),
    tagline: values.tagline.trim(),
    about: values.about.trim(),
    address: values.address.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    zalo: values.zalo.trim(),
    mapUrl: values.mapUrl.trim(),
    logo: values.logo.trim(),
    socialLinks: {
      facebook: values.socialLinks.facebook.trim(),
      instagram: values.socialLinks.instagram.trim(),
    },
    openingHours: values.openingHours.map((row) => {
      if (row.closed) {
        return {
          day: row.day,
          open: TIME_RE.test(row.open) ? row.open : '07:00',
          close: TIME_RE.test(row.close) ? row.close : '22:00',
          closed: true,
        };
      }
      return { day: row.day, open: row.open, close: row.close, closed: false };
    }),
  };
}

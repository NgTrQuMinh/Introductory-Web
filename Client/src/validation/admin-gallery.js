import { z } from 'zod';

/**
 * Kiểm tra form thư viện ảnh ở client (WBS 5.4).
 * Quy tắc bám `Server/src/validation/gallery.validation.js`: ảnh bắt buộc, đường dẫn
 * bắt đầu bằng `/` hoặc `http(s)://`; chú thích ≤ 200; thứ tự là số nguyên không âm.
 */

function toDigits(value) {
  return String(value ?? '')
    .replace(/[.,\s]/g, '')
    .trim();
}

export const galleryFormSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng tải ảnh lên hoặc nhập đường dẫn ảnh.' });
      } else if (value.length > 500) {
        ctx.addIssue({ code: 'custom', message: 'Đường dẫn ảnh tối đa 500 ký tự.' });
      } else if (!value.startsWith('/') && !/^https?:\/\//i.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Đường dẫn ảnh phải bắt đầu bằng / hoặc http(s)://.',
        });
      }
    }),
  caption: z.string().trim().max(200, 'Chú thích tối đa 200 ký tự.'),
  order: z.string().superRefine((value, ctx) => {
    const digits = toDigits(value);
    if (!digits) return;
    if (!/^-?\d+$/.test(digits)) {
      ctx.addIssue({ code: 'custom', message: 'Thứ tự phải là số nguyên.' });
      return;
    }
    const number = Number(digits);
    if (!Number.isSafeInteger(number)) {
      ctx.addIssue({ code: 'custom', message: 'Thứ tự quá lớn.' });
    } else if (number < 0) {
      ctx.addIssue({ code: 'custom', message: 'Thứ tự không được âm.' });
    } else if (number > 10000) {
      ctx.addIssue({ code: 'custom', message: 'Thứ tự tối đa 10000.' });
    }
  }),
  isActive: z.boolean(),
});

export function toGalleryPayload(values) {
  const digits = toDigits(values.order);
  return {
    imageUrl: values.imageUrl.trim(),
    caption: values.caption.trim(),
    order: digits ? Number(digits) : 0,
    isActive: Boolean(values.isActive),
  };
}

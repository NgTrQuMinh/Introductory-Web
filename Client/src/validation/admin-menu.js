import { z } from 'zod';

/**
 * Kiểm tra dữ liệu form quản trị món/nhóm món ở client (WBS 4.7).
 * Quy tắc bám đúng hợp đồng zod của server (`Server/src/validation/item.validation.js`,
 * `category.validation.js`) để lỗi hiện ngay dưới ô thay vì chờ server trả 400.
 *
 * Mỗi trường chỉ trả một lỗi đầu tiên. Giá/thứ tự nhập dạng chuỗi (input number)
 * và được đổi sang số nguyên trước khi gửi.
 */

/** Bỏ dấu chấm/phẩy/khoảng trắng người Việt hay gõ khi nhập tiền: 25.000 -> 25000. */ function toDigits(
  value,
) {
  return String(value ?? '')
    .replace(/[.,\s]/g, '')
    .trim();
}

function integerField({ label, lowerLabel = label.toLowerCase(), required = true, min = 0, max }) {
  return z.string().superRefine((value, ctx) => {
    const digits = toDigits(value);
    if (!digits) {
      if (required) ctx.addIssue({ code: 'custom', message: `Vui lòng nhập ${lowerLabel}.` });
      return;
    }

    if (!/^-?\d+$/.test(digits)) {
      ctx.addIssue({ code: 'custom', message: `${label} phải là số nguyên.` });
      return;
    }

    const number = Number(digits);
    if (!Number.isSafeInteger(number)) {
      ctx.addIssue({ code: 'custom', message: `${label} quá lớn.` });
      return;
    }
    if (number < min) {
      ctx.addIssue({ code: 'custom', message: `${label} không được âm.` });
      return;
    }
    if (max !== undefined && number > max) {
      ctx.addIssue({ code: 'custom', message: `${label} tối đa ${max}.` });
    }
  });
}

const optionalText = (max, message) => z.string().trim().max(max, message);

function requiredText(max, requiredMessage, maxMessage) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) ctx.addIssue({ code: 'custom', message: requiredMessage });
      else if (value.length > max) ctx.addIssue({ code: 'custom', message: maxMessage });
    });
}

export const itemFormSchema = z.object({
  name: requiredText(120, 'Vui lòng nhập tên món.', 'Tên món tối đa 120 ký tự.'),
  category: z.string().superRefine((value, ctx) => {
    if (!value) ctx.addIssue({ code: 'custom', message: 'Vui lòng chọn nhóm món.' });
  }),
  price: integerField({ label: 'Giá', required: true }),
  unit: optionalText(20, 'Đơn vị tối đa 20 ký tự.'),
  description: optionalText(500, 'Mô tả tối đa 500 ký tự.'),
  image: optionalText(500, 'Đường dẫn ảnh tối đa 500 ký tự.'),
  order: integerField({ label: 'Thứ tự', required: false, max: 10000 }),
  isActive: z.boolean(),
});

export const categoryFormSchema = z.object({
  name: requiredText(60, 'Vui lòng nhập tên nhóm.', 'Tên nhóm tối đa 60 ký tự.'),
  order: integerField({ label: 'Thứ tự', required: false, max: 10000 }),
  isActive: z.boolean(),
});

/** Chuỗi người dùng gõ -> số nguyên; gọi sau khi schema đã xác nhận hợp lệ. */
export function toInteger(value, fallback = 0) {
  const digits = toDigits(value);
  return digits ? Number(digits) : fallback;
}

/** Trả payload gửi API từ dữ liệu form. */
export function toItemPayload(values) {
  return {
    name: values.name.trim(),
    category: values.category,
    price: toInteger(values.price),
    unit: values.unit.trim() || 'phần',
    description: values.description.trim(),
    image: values.image.trim(),
    order: toInteger(values.order, 0),
    isActive: Boolean(values.isActive),
  };
}

export function toCategoryPayload(values) {
  return {
    name: values.name.trim(),
    order: toInteger(values.order, 0),
    isActive: Boolean(values.isActive),
  };
}

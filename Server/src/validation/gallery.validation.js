const { z } = require('zod');
const { includeInactiveSchema } = require('./common.validation');

/**
 * Đường dẫn ảnh thư viện: đường dẫn nội bộ (`/uploads/...`, `/images/...`)
 * hoặc URL http(s). Chặn `javascript:`, `data:` và đường dẫn không bắt đầu bằng `/`.
 */
const imageUrlSchema = z
  .string({ error: 'Đường dẫn ảnh là bắt buộc' })
  .trim()
  .min(1, 'Đường dẫn ảnh là bắt buộc')
  .max(500, 'Đường dẫn ảnh tối đa 500 ký tự')
  .refine((value) => value.startsWith('/') || /^https?:\/\//i.test(value), {
    message: 'Đường dẫn ảnh phải bắt đầu bằng / hoặc http(s)://',
  });

const galleryFields = {
  imageUrl: imageUrlSchema,
  caption: z
    .string({ error: 'Chú thích phải là chuỗi' })
    .trim()
    .max(200, 'Chú thích tối đa 200 ký tự')
    .optional(),
  order: z.coerce
    .number({ error: 'Thứ tự phải là số' })
    .int('Thứ tự phải là số nguyên')
    .min(0, 'Thứ tự không được âm')
    .optional(),
  isActive: z.boolean({ error: 'isActive phải là true hoặc false' }).optional(),
};

const galleryCreateSchema = z.object(galleryFields);

const galleryUpdateSchema = z
  .object(galleryFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật',
  });

const galleryListQuerySchema = z.object({ includeInactive: includeInactiveSchema });

module.exports = { galleryCreateSchema, galleryUpdateSchema, galleryListQuerySchema };

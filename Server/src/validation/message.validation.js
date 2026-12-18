const { z } = require('zod');

/**
 * Hợp đồng quản trị tin nhắn liên hệ (F06.4, WBS 4.8).
 * - `GET /api/messages`: lọc theo `isRead`, phân trang giống danh sách món.
 * - `PATCH /api/messages/:id/read` và `DELETE /api/messages/:id`: chỉ cần id hợp lệ.
 */
const messageListQuerySchema = z.object({
  page: z.coerce
    .number({ error: 'page phải là số' })
    .int('page phải là số nguyên')
    .min(1, 'page phải lớn hơn hoặc bằng 1')
    .max(10000, 'page tối đa 10000')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit phải là số' })
    .int('limit phải là số nguyên')
    .min(1, 'limit phải lớn hơn hoặc bằng 1')
    .max(100, 'limit tối đa 100')
    .default(20),
  isRead: z
    .enum(['true', 'false'], { error: 'isRead chỉ nhận true hoặc false' })
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
});

module.exports = { messageListQuerySchema };

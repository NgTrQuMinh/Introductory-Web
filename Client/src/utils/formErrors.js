/**
 * Gắn lỗi `400` (error.details) của API vào đúng ô của form quản trị.
 * Trả `true` nếu có ít nhất một lỗi được gắn, để trang không hiện thêm khối lỗi chung.
 */
export function applyFieldErrors(error, fields, setError) {
  const details = Array.isArray(error?.details) ? error.details : [];
  let mapped = false;

  for (const detail of details) {
    const field = typeof detail?.field === 'string' ? detail.field.split('.')[0] : '';
    if (fields.includes(field) && detail.message) {
      setError(field, { type: 'server', message: detail.message });
      mapped = true;
    }
  }

  return mapped;
}

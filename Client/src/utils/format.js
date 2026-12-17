/** Định dạng giá theo quy ước 0.2 F03: 25.000đ, không thập phân. */
export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '';
  return `${number.toLocaleString('vi-VN')}đ`;
}

/**
 * Định dạng ngày hẹn (YYYY-MM-DD hoặc ISO) thành dd/mm/yyyy, không phụ thuộc múi giờ máy:
 * server lưu ngày hẹn lúc 00:00 UTC nên đọc thẳng phần ngày.
 */
export function formatDate(value) {
  if (!value) return '—';

  let raw;
  if (typeof value === 'string') {
    raw = value.slice(0, 10);
  } else {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    raw = date.toISOString().slice(0, 10);
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return '—';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Định dạng thời điểm cho khu quản trị; giá trị rỗng/sai trả dấu gạch ngang. */
export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

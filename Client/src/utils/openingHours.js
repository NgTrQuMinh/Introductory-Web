/** "07:30" -> 450 (phút từ 0h). */
function toMinutes(time) {
  const [hour, minute] = String(time).split(':').map(Number);
  return hour * 60 + minute;
}

function findEntry(openingHours, day) {
  return (openingHours ?? []).find((entry) => entry.day === day);
}

/** Bảng giờ mở cửa theo thứ tự hiển thị: Thứ 2 → Chủ nhật. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function getWeekHours(openingHours) {
  return WEEK_ORDER.map((day) => findEntry(openingHours, day)).filter(Boolean);
}

/**
 * Trạng thái mở/đóng tại thời điểm `now` theo giờ máy người xem.
 * Trả về nhãn hiển thị và mốc mở cửa kế tiếp để trang chủ không phải tự tính.
 */
export function getOpeningState(openingHours, now = new Date()) {
  const today = findEntry(openingHours, now.getDay());
  const minutes = now.getHours() * 60 + now.getMinutes();

  if (today && !today.closed) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);

    if (minutes >= open && minutes < close) {
      return {
        isOpen: true,
        today,
        label: 'Đang mở',
        detail: `Đến ${today.close}`,
      };
    }
  }

  // Tìm mốc mở cửa kế tiếp trong 8 ngày (hôm nay có thể đã đóng).
  for (let offset = 0; offset < 8; offset += 1) {
    const day = (now.getDay() + offset) % 7;
    const entry = findEntry(openingHours, day);
    if (!entry || entry.closed) continue;

    const open = toMinutes(entry.open);
    if (offset === 0 && minutes >= open) continue; // hôm nay đã qua giờ mở

    return {
      isOpen: false,
      today,
      label: 'Đã đóng',
      detail:
        offset === 0
          ? `Mở cửa lúc ${entry.open}`
          : `Mở lại ${entry.open} ${entry.label.toLowerCase()}`,
    };
  }

  return { isOpen: false, today, label: 'Đã đóng', detail: 'Xem giờ mở cửa bên dưới' };
}

/** "07:00 – 22:00" hoặc "Nghỉ". */
export function formatDayHours(entry) {
  if (!entry || entry.closed) return 'Nghỉ';
  return `${entry.open} – ${entry.close}`;
}

/** Giờ mở cửa hôm nay, dùng cho dòng thông tin nhanh. */
export function getTodayHours(openingHours, now = new Date()) {
  const today = findEntry(openingHours, now.getDay());
  return { today, text: formatDayHours(today) };
}

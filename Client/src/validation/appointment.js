import { z } from 'zod';

/**
 * Kiểm tra dữ liệu form đặt lịch hẹn ở client (WBS 5.5).
 * Quy tắc bám `Server/src/validation/appointment.validation.js` và model `appointments` (3.2):
 * tên 2–80, SĐT 8–12 số, dịch vụ 2–120, ngày hẹn hôm nay → 90 ngày tới (giờ Việt Nam),
 * giờ HH:mm và nếu hẹn hôm nay thì phải sau thời điểm hiện tại; ghi chú ≤ 500.
 */

const SITE_TZ = 'Asia/Ho_Chi_Minh';
const PHONE_CHARS_RE = /^[0-9+\s().-]+$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const MAX_DAYS_AHEAD = 90;

const countDigits = (value) => String(value).replace(/\D/g, '').length;

/** Ngày hôm nay dạng YYYY-MM-DD theo giờ Việt Nam. */
export function todayInSiteTz(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Giờ hiện tại dạng HH:mm theo giờ Việt Nam (24 giờ). */
export function nowTimeInSiteTz(now = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
}

/** Cộng/trừ ngày trên chuỗi YYYY-MM-DD mà không bị lệch múi giờ. */
export function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function isRealDate(dateString) {
  if (!DATE_RE.test(dateString)) return false;
  const [year, month, day] = dateString.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const appointmentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập họ tên.' });
        } else if (value.length < 2) {
          ctx.addIssue({ code: 'custom', message: 'Họ tên cần ít nhất 2 ký tự.' });
        } else if (value.length > 80) {
          ctx.addIssue({ code: 'custom', message: 'Họ tên tối đa 80 ký tự.' });
        }
      }),

    phone: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        const digits = countDigits(value);
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập số điện thoại.' });
        } else if (!PHONE_CHARS_RE.test(value) || digits < 8 || digits > 12) {
          ctx.addIssue({ code: 'custom', message: 'Số điện thoại chưa đúng (8–12 số).' });
        }
      }),

    service: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập dịch vụ hoặc mục đích hẹn.' });
        } else if (value.length < 2) {
          ctx.addIssue({ code: 'custom', message: 'Dịch vụ cần ít nhất 2 ký tự.' });
        } else if (value.length > 120) {
          ctx.addIssue({ code: 'custom', message: 'Dịch vụ tối đa 120 ký tự.' });
        }
      }),

    date: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng chọn ngày hẹn.' });
          return;
        }
        if (!isRealDate(value)) {
          ctx.addIssue({ code: 'custom', message: 'Ngày hẹn không hợp lệ.' });
          return;
        }
        const today = todayInSiteTz();
        if (value < today) {
          ctx.addIssue({ code: 'custom', message: 'Ngày hẹn không được ở quá khứ.' });
        } else if (value > addDays(today, MAX_DAYS_AHEAD)) {
          ctx.addIssue({
            code: 'custom',
            message: `Chỉ nhận lịch hẹn trong vòng ${MAX_DAYS_AHEAD} ngày tới.`,
          });
        }
      }),

    time: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng chọn giờ hẹn.' });
        } else if (!TIME_RE.test(value)) {
          ctx.addIssue({ code: 'custom', message: 'Giờ hẹn phải có dạng HH:mm.' });
        }
      }),

    note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự.'),

    // Honeypot: người thật không thấy ô này; có giá trị nghĩa là bot.
    website: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.date !== todayInSiteTz() || !TIME_RE.test(value.time)) return;
    if (value.time <= nowTimeInSiteTz()) {
      ctx.addIssue({
        code: 'custom',
        path: ['time'],
        message: 'Giờ hẹn đã qua, vui lòng chọn giờ khác.',
      });
    }
  });

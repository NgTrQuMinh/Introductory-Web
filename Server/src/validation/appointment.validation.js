const { z } = require('zod');
const { TIME_RE } = require('../utils/validators');

/**
 * Hợp đồng đặt lịch hẹn (WBS 5.5), dùng lại model `appointments` (3.2):
 * - Khách gửi `name`, `phone`, `service`, `date` (YYYY-MM-DD), `time` (HH:mm), `note` (không bắt buộc).
 * - `status` do server quyết định (mặc định `pending`), zod bỏ nếu client gửi lên.
 * - `website` là honeypot giống form liên hệ: nhận mọi kiểu, controller lặng lẽ bỏ qua.
 * - Ngày tính theo múi giờ Việt Nam (Asia/Ho_Chi_Minh): không nhận ngày đã qua,
 *   không nhận quá 90 ngày tới; nếu hẹn hôm nay thì giờ phải sau thời điểm hiện tại.
 */

const PHONE_CHARS_RE = /^[0-9+\s().-]+$/;
const countDigits = (value) => String(value).replace(/\D/g, '').length;

const SITE_TZ = 'Asia/Ho_Chi_Minh';
const MAX_DAYS_AHEAD = 90;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const STATUS_VALUES = ['pending', 'confirmed', 'cancelled', 'done'];

/** Ngày hôm nay dạng YYYY-MM-DD theo giờ Việt Nam. */
function todayInSiteTz(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Giờ hiện tại dạng HH:mm theo giờ Việt Nam (24 giờ). */
function nowTimeInSiteTz(now = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
}

/** Cộng/trừ ngày trên chuỗi YYYY-MM-DD mà không bị lệch múi giờ. */
function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function isRealDate(dateString) {
  if (!DATE_RE.test(dateString)) return false;
  const [year, month, day] = dateString.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

const calendarDateSchema = z
  .string({ error: 'Ngày hẹn không hợp lệ' })
  .trim()
  .refine(isRealDate, 'Ngày hẹn không hợp lệ');

const appointmentStatusSchema = z.enum(STATUS_VALUES, {
  error: 'Trạng thái lịch hẹn không hợp lệ',
});

const appointmentCreateSchema = z
  .object({
    name: z
      .string({ error: 'Họ tên là bắt buộc' })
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
      .string({ error: 'Số điện thoại là bắt buộc' })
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
      .string({ error: 'Dịch vụ là bắt buộc' })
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
      .string({ error: 'Vui lòng chọn ngày hẹn.' })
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
      .string({ error: 'Vui lòng chọn giờ hẹn.' })
      .trim()
      .superRefine((value, ctx) => {
        if (!value) {
          ctx.addIssue({ code: 'custom', message: 'Vui lòng chọn giờ hẹn.' });
        } else if (!TIME_RE.test(value)) {
          ctx.addIssue({ code: 'custom', message: 'Giờ hẹn phải có dạng HH:mm.' });
        }
      }),

    note: z
      .string({ error: 'Ghi chú phải là chuỗi' })
      .trim()
      .max(500, 'Ghi chú tối đa 500 ký tự.')
      .optional(),

    // Honeypot: nhận mọi kiểu, controller chỉ cần biết "có giá trị hay không".
    website: z.unknown().optional(),
  })
  .superRefine((value, ctx) => {
    if (typeof value.date !== 'string' || typeof value.time !== 'string') return;
    if (value.date !== todayInSiteTz() || !TIME_RE.test(value.time)) return;
    if (value.time <= nowTimeInSiteTz()) {
      ctx.addIssue({
        code: 'custom',
        path: ['time'],
        message: 'Giờ hẹn đã qua, vui lòng chọn giờ khác.',
      });
    }
  });

const appointmentStatusUpdateSchema = z.object({ status: appointmentStatusSchema });

const appointmentListQuerySchema = z.object({
  status: appointmentStatusSchema.optional(),
  date: calendarDateSchema.optional(),
});

module.exports = {
  MAX_DAYS_AHEAD,
  todayInSiteTz,
  nowTimeInSiteTz,
  addDays,
  isRealDate,
  appointmentCreateSchema,
  appointmentStatusUpdateSchema,
  appointmentListQuerySchema,
};

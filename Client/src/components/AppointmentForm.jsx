import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useSite } from '../site/site-context.js';
import { api } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import {
  MAX_DAYS_AHEAD,
  addDays,
  appointmentSchema,
  todayInSiteTz,
} from '../validation/appointment.js';
import { CheckIcon } from './icons.jsx';

const FIELD_NAMES = ['name', 'phone', 'service', 'date', 'time', 'note'];

const SERVICE_SUGGESTIONS = [
  'Đặt bàn nhóm',
  'Đặt bánh sinh nhật',
  'Hẹn nhóm làm việc',
  'Hẹn gặp đối tác',
];

const inputClass = (invalid) =>
  `block min-h-12 w-full rounded-sm border bg-surface px-3 text-base text-ink transition-colors placeholder:text-muted/60 ${
    invalid ? 'border-danger' : 'border-line hover:border-brand-300'
  }`;

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-danger">
      {' '}
      *
    </span>
  );
}

/**
 * Form đặt lịch hẹn công khai (WBS 5.5) — react-hook-form + zod, lỗi tiếng Việt dưới từng ô.
 * Gửi `POST /api/appointments`; server kiểm tra lại và trả `409 CONFLICT` nếu khung giờ
 * đã có lịch đang chờ/đã xác nhận — khi đó báo ngay dưới ô giờ và focus lại ô giờ.
 */
export default function AppointmentForm() {
  const site = useSite();
  const [bounds] = useState(() => {
    const today = todayInSiteTz();
    return { min: today, max: addDays(today, MAX_DAYS_AHEAD) };
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      phone: '',
      service: '',
      date: '',
      time: '',
      note: '',
      website: '',
    },
  });

  const [sent, setSent] = useState(null);
  const [serverError, setServerError] = useState(null);
  const justReset = useRef(false);

  const noteValue = useWatch({ control, name: 'note', defaultValue: '' });
  const noteLength = (noteValue ?? '').length;

  useEffect(() => {
    if (!sent && justReset.current) {
      justReset.current = false;
      setFocus('name');
    }
  }, [sent, setFocus]);

  /** Gắn lỗi theo trường khi server trả `details: [{ field, message }]` (3.5). */
  function applyServerDetails(error) {
    const details = Array.isArray(error.details) ? error.details : [];
    let mapped = false;

    for (const detail of details) {
      const field = typeof detail?.field === 'string' ? detail.field.split('.')[0] : '';
      if (FIELD_NAMES.includes(field) && detail.message) {
        setError(field, { type: 'server', message: detail.message });
        mapped = true;
      }
    }

    return mapped;
  }

  async function onSubmit(values) {
    setServerError(null);

    // Bot điền vào ô ẩn: giả lập thành công, không gọi API.
    if (values.website) {
      setSent({ date: values.date, time: values.time });
      reset();
      return;
    }

    try {
      await api.createAppointment({
        name: values.name.trim(),
        phone: values.phone.trim(),
        service: values.service.trim(),
        date: values.date,
        time: values.time,
        note: values.note.trim(),
      });
      setSent({ date: values.date, time: values.time });
      reset();
    } catch (error) {
      if (error.status === 409) {
        const message = error.message || 'Khung giờ này đã có lịch hẹn. Vui lòng chọn giờ khác.';
        setError('time', { type: 'server', message });
        setServerError({
          title: 'Khung giờ này đã có lịch hẹn.',
          message: 'Vui lòng chọn giờ khác hoặc ngày khác.',
        });
        setFocus('time');
        return;
      }

      if (error.status === 429) {
        setServerError({
          title: 'Bạn gửi hơi nhanh.',
          message: 'Vui lòng thử lại sau ít phút.',
        });
        return;
      }

      if (applyServerDetails(error)) return;

      setServerError({
        title: 'Chưa gửi được yêu cầu đặt lịch.',
        message: error.message,
        requestId: error.requestId,
        fallback: true,
      });
    }
  }

  function handleBookAnother() {
    justReset.current = true;
    setSent(null);
    setServerError(null);
    reset();
  }

  return (
    <section
      aria-labelledby="dat-lich-hen"
      className="max-w-[560px] rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8"
    >
      <h2 id="dat-lich-hen" className="text-2xl">
        Gửi yêu cầu đặt lịch
      </h2>
      <p className="mt-2 text-sm text-muted">
        Quán gọi xác nhận trong giờ mở cửa. Mỗi khung giờ chỉ nhận một lịch đang chờ hoặc đã xác
        nhận. Trường có dấu <span className="font-semibold text-danger">*</span> là bắt buộc.
      </p>

      {sent ? (
        <div role="status" className="mt-6 rounded-md border border-success/20 bg-success-bg p-5">
          <div className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-success">
              <CheckIcon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg text-ink">Đã gửi yêu cầu đặt lịch!</h3>
              <p className="mt-1 text-sm text-muted">
                Quán nhận lịch ngày <strong className="text-ink">{formatDate(sent.date)}</strong>{' '}
                lúc <strong className="text-ink">{sent.time}</strong> và sẽ gọi xác nhận. Nếu cần
                gấp, gọi{' '}
                <a href={site.phone.href} className="font-semibold text-brand-700">
                  {site.phone.display}
                </a>
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBookAnother}
            className="mt-5 inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Đặt lịch khác
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="appointment-name" className="block text-sm font-semibold">
                Họ và tên
                <RequiredMark />
              </label>
              <input
                id="appointment-name"
                type="text"
                autoComplete="name"
                placeholder="Nguyễn Văn A"
                aria-required="true"
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'appointment-name-error' : undefined}
                className={`mt-1.5 ${inputClass(errors.name)}`}
                {...register('name')}
              />
              <FieldError id="appointment-name-error" message={errors.name?.message} />
            </div>

            <div>
              <label htmlFor="appointment-phone" className="block text-sm font-semibold">
                Số điện thoại
                <RequiredMark />
              </label>
              <input
                id="appointment-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0905 123 456"
                aria-required="true"
                aria-invalid={errors.phone ? 'true' : 'false'}
                aria-describedby={errors.phone ? 'appointment-phone-error' : undefined}
                className={`mt-1.5 ${inputClass(errors.phone)}`}
                {...register('phone')}
              />
              <FieldError id="appointment-phone-error" message={errors.phone?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="appointment-service" className="block text-sm font-semibold">
              Dịch vụ / mục đích hẹn
              <RequiredMark />
            </label>
            <input
              id="appointment-service"
              type="text"
              list="appointment-service-options"
              placeholder="Ví dụ: Đặt bàn 4 người, đặt bánh sinh nhật"
              aria-required="true"
              aria-invalid={errors.service ? 'true' : 'false'}
              aria-describedby={
                errors.service ? 'appointment-service-error' : 'appointment-service-hint'
              }
              className={`mt-1.5 ${inputClass(errors.service)}`}
              {...register('service')}
            />
            <datalist id="appointment-service-options">
              {SERVICE_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <p id="appointment-service-hint" className="mt-1.5 text-xs text-muted">
              Chọn gợi ý hoặc tự nhập mục đích của bạn.
            </p>
            <FieldError id="appointment-service-error" message={errors.service?.message} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="appointment-date" className="block text-sm font-semibold">
                Ngày hẹn
                <RequiredMark />
              </label>
              <input
                id="appointment-date"
                type="date"
                min={bounds.min}
                max={bounds.max}
                aria-required="true"
                aria-invalid={errors.date ? 'true' : 'false'}
                aria-describedby={errors.date ? 'appointment-date-error' : 'appointment-date-hint'}
                className={`mt-1.5 ${inputClass(errors.date)}`}
                {...register('date')}
              />
              <p id="appointment-date-hint" className="mt-1.5 text-xs text-muted">
                Từ hôm nay đến {MAX_DAYS_AHEAD} ngày tới.
              </p>
              <FieldError id="appointment-date-error" message={errors.date?.message} />
            </div>

            <div>
              <label htmlFor="appointment-time" className="block text-sm font-semibold">
                Giờ hẹn
                <RequiredMark />
              </label>
              <input
                id="appointment-time"
                type="time"
                aria-required="true"
                aria-invalid={errors.time ? 'true' : 'false'}
                aria-describedby={errors.time ? 'appointment-time-error' : 'appointment-time-hint'}
                className={`mt-1.5 ${inputClass(errors.time)}`}
                {...register('time')}
              />
              <p id="appointment-time-hint" className="mt-1.5 text-xs text-muted">
                Giờ mở cửa 07:00–22:00 (cuối tuần đến 22:30).
              </p>
              <FieldError id="appointment-time-error" message={errors.time?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="appointment-note" className="block text-sm font-semibold">
              Ghi chú <span className="font-normal text-muted">(không bắt buộc)</span>
            </label>
            <textarea
              id="appointment-note"
              rows={3}
              maxLength={500}
              placeholder="Số người, yêu cầu đặc biệt hoặc nội dung đặt bánh…"
              aria-invalid={errors.note ? 'true' : 'false'}
              aria-describedby={errors.note ? 'appointment-note-error' : undefined}
              className={`mt-1.5 resize-y py-2.5 ${inputClass(errors.note)}`}
              {...register('note')}
            />
            <div className="flex items-start justify-between gap-3">
              <FieldError id="appointment-note-error" message={errors.note?.message} />
              <span className="ml-auto mt-1.5 shrink-0 text-xs tabular-nums text-muted">
                {noteLength}/500
              </span>
            </div>
          </div>

          {/* Honeypot — ẩn với người dùng, bot thường điền vào. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="appointment-website">Website (để trống)</label>
            <input
              id="appointment-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register('website')}
            />
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg p-4 text-sm text-danger"
            >
              <p className="font-semibold">{serverError.title}</p>
              <p className="mt-1">{serverError.message}</p>
              {serverError.fallback && (
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                  <a href={site.phone.href} className="text-danger underline">
                    Gọi {site.phone.display}
                  </a>
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noreferrer"
                    className="text-danger underline"
                  >
                    Nhắn Zalo
                  </a>
                </p>
              )}
              {serverError.requestId && (
                <p className="mt-1 text-xs">Mã yêu cầu: {serverError.requestId}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Đang gửi…
              </>
            ) : (
              'Gửi yêu cầu đặt lịch'
            )}
          </button>

          <p className="text-center text-xs text-muted">
            Quán chỉ dùng thông tin này để liên hệ xác nhận lịch hẹn.
          </p>
        </form>
      )}
    </section>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useSite } from '../site/site-context.js';
import { api } from '../services/api.js';
import { contactSchema } from '../validation/contact.js';
import { CheckIcon } from './icons.jsx';

const FIELD_NAMES = ['name', 'phone', 'email', 'content'];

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
 * Form liên hệ (0.2 F05) — react-hook-form + zod, lỗi tiếng Việt ngay dưới trường.
 * Gửi `POST /api/contact` (API lưu `messages` từ WBS 5.1). Nhánh 404 giữ lại để
 * báo tử tế nếu web mới deploy trước khi API kịp cập nhật.
 */
export default function ContactForm() {
  const site = useSite();
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: '', phone: '', email: '', content: '', website: '' },
  });

  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState(null);
  const justReset = useRef(false);

  const contentValue = useWatch({ control, name: 'content', defaultValue: '' });
  const contentLength = (contentValue ?? '').length;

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
      setSent(true);
      reset();
      return;
    }

    try {
      await api.sendContact({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        content: values.content.trim(),
      });
      setSent(true);
      reset();
    } catch (error) {
      if (error.status === 404) {
        setServerError({
          title: 'Hệ thống nhận tin chưa sẵn sàng.',
          message: 'Tin nhắn qua form chưa gửi được. Bạn gọi điện hoặc nhắn Zalo giúp quán nhé.',
          fallback: true,
        });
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
        title: 'Chưa gửi được tin nhắn.',
        message: error.message,
        requestId: error.requestId,
      });
    }
  }

  function handleSendAnother() {
    justReset.current = true;
    setSent(false);
    setServerError(null);
    reset();
  }

  return (
    <section
      aria-labelledby="gui-tin"
      className="max-w-[520px] rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8"
    >
      <h2 id="gui-tin" className="text-2xl">
        Gửi tin nhắn
      </h2>
      <p className="mt-2 text-sm text-muted">
        Đặt bánh, hẹn bàn hay hỏi đường — quán phản hồi trong 24 giờ. Trường có dấu{' '}
        <span className="font-semibold text-danger">*</span> là bắt buộc.
      </p>

      {sent ? (
        <div role="status" className="mt-6 rounded-md border border-success/20 bg-success-bg p-5">
          <div className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-success">
              <CheckIcon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg text-ink">Đã gửi tin nhắn!</h3>
              <p className="mt-1 text-sm text-muted">
                Quán sẽ phản hồi trong 24 giờ. Nếu cần gấp, gọi{' '}
                <a href={site.phone.href} className="font-semibold text-brand-700">
                  {site.phone.display}
                </a>
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendAnother}
            className="mt-5 inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Gửi tin khác
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold">
              Họ và tên
              <RequiredMark />
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Nguyễn Văn A"
              aria-required="true"
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={errors.name ? 'name-error' : undefined}
              className={`mt-1.5 ${inputClass(errors.name)}`}
              {...register('name')}
            />
            <FieldError id="name-error" message={errors.name?.message} />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-semibold">
              Số điện thoại
              <RequiredMark />
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0905 123 456"
              aria-required="true"
              aria-invalid={errors.phone ? 'true' : 'false'}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              className={`mt-1.5 ${inputClass(errors.phone)}`}
              {...register('phone')}
            />
            <FieldError id="phone-error" message={errors.phone?.message} />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold">
              Email <span className="font-normal text-muted">(không bắt buộc)</span>
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="ban@email.com"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className={`mt-1.5 ${inputClass(errors.email)}`}
              {...register('email')}
            />
            <FieldError id="email-error" message={errors.email?.message} />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-semibold">
              Nội dung
              <RequiredMark />
            </label>
            <textarea
              id="content"
              rows={4}
              maxLength={1000}
              placeholder="Bạn muốn hỏi gì, đặt bánh hay hẹn giờ tới?"
              aria-required="true"
              aria-invalid={errors.content ? 'true' : 'false'}
              aria-describedby={errors.content ? 'content-error' : undefined}
              className={`mt-1.5 resize-y py-2.5 ${inputClass(errors.content)}`}
              {...register('content')}
            />
            <div className="flex items-start justify-between gap-3">
              <FieldError id="content-error" message={errors.content?.message} />
              <span className="ml-auto mt-1.5 shrink-0 text-xs tabular-nums text-muted">
                {contentLength}/1000
              </span>
            </div>
          </div>

          {/* Honeypot (F05) — ẩn với người dùng, bot thường điền vào. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="website">Website (để trống)</label>
            <input
              id="website"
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
              'Gửi tin nhắn'
            )}
          </button>

          <p className="text-center text-xs text-muted">
            Quán chỉ dùng thông tin này để phản hồi bạn.
          </p>
        </form>
      )}
    </section>
  );
}

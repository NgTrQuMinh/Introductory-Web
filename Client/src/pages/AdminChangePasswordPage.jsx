import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import AdminFieldError from '../components/AdminFieldError.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import Spinner from '../components/Spinner.jsx';
import { EyeIcon, EyeOffIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { applyFieldErrors } from '../utils/formErrors.js';
import { controlClass, primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';
import { changePasswordSchema } from '../validation/change-password.js';

const TITLE = 'Đổi mật khẩu quản trị — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Đổi mật khẩu đăng nhập khu quản trị website.';
const FIELDS = ['currentPassword', 'newPassword', 'confirmPassword'];
const EMPTY_VALUES = { currentPassword: '', newPassword: '', confirmPassword: '' };
const HIDDEN_VISIBILITY = { currentPassword: false, newPassword: false, confirmPassword: false };

function PasswordInput({ id, label, autoComplete, visible, onToggle, error, hint, registration }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label} <span className="text-danger">*</span>
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-required="true"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`${controlClass(Boolean(error))} pr-12`}
          {...registration}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-sm text-muted hover:text-ink"
        >
          {visible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      <AdminFieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/**
 * Trang đổi mật khẩu quản trị (WBS 8.2, `/admin/doi-mat-khau`).
 * Gọi `PUT /api/auth/password` qua `AuthProvider.changePassword`; server tăng `tokenVersion`
 * để thu hồi mọi token cũ và trả token mới — provider lưu ngay để phiên hiện tại không bị đăng xuất.
 */
export default function AdminChangePasswordPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const { user, changePassword } = useAuth();
  const [visibility, setVisibility] = useState(HIDDEN_VISIBILITY);
  const [serverError, setServerError] = useState(null);
  const [notice, setNotice] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_VALUES,
  });

  function toggle(field) {
    setVisibility((previous) => ({ ...previous, [field]: !previous[field] }));
  }

  async function onSubmit(values) {
    setServerError(null);
    setNotice(null);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset(EMPTY_VALUES);
      setVisibility(HIDDEN_VISIBILITY);
      setNotice({
        title: 'Đã đổi mật khẩu quản trị',
        message:
          'Mật khẩu mới có hiệu lực ngay trên phiên này. Các thiết bị khác đang đăng nhập bằng mật khẩu cũ sẽ tự đăng xuất khi gửi yêu cầu tiếp theo.',
      });
    } catch (error) {
      if (applyFieldErrors(error, FIELDS, setError)) return;
      setServerError({
        message: error.message || 'Chưa đổi được mật khẩu. Vui lòng thử lại.',
        requestId: error.requestId,
      });
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 lg:py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Quản trị</p>
      <h1 className="mt-1 text-3xl leading-tight">Đổi mật khẩu quản trị</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Cập nhật mật khẩu đăng nhập khu quản trị. Sau khi đổi, mọi phiên đăng nhập cũ trên thiết bị
        khác sẽ bị thu hồi; phiên hiện tại tiếp tục hoạt động bình thường.
      </p>

      {notice && (
        <div className="mt-6">
          <AdminNotice
            tone="success"
            title={notice.title}
            message={notice.message}
            onDismiss={() => setNotice(null)}
          />
        </div>
      )}

      <div className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6">
        <p className="rounded-md border border-line bg-canvas p-4 text-sm text-muted">
          Tài khoản: <span className="font-semibold break-all text-ink">{user?.email || '—'}</span>.
          Mật khẩu mới cần ít nhất 8 ký tự và khác mật khẩu hiện tại; không dùng lại mật khẩu cũ.
        </p>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5">
          <PasswordInput
            id="change-currentPassword"
            label="Mật khẩu hiện tại"
            autoComplete="current-password"
            visible={visibility.currentPassword}
            onToggle={() => toggle('currentPassword')}
            error={errors.currentPassword?.message}
            hint="Mật khẩu đang dùng để đăng nhập quản trị."
            registration={register('currentPassword')}
          />

          <PasswordInput
            id="change-newPassword"
            label="Mật khẩu mới"
            autoComplete="new-password"
            visible={visibility.newPassword}
            onToggle={() => toggle('newPassword')}
            error={errors.newPassword?.message}
            hint="Ít nhất 8 ký tự, tối đa 200 ký tự và phải khác mật khẩu hiện tại."
            registration={register('newPassword')}
          />

          <PasswordInput
            id="change-confirmPassword"
            label="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            visible={visibility.confirmPassword}
            onToggle={() => toggle('confirmPassword')}
            error={errors.confirmPassword?.message}
            hint="Gõ lại mật khẩu mới để tránh nhập nhầm."
            registration={register('confirmPassword')}
          />

          {serverError && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
            >
              <p className="font-semibold">{serverError.message}</p>
              {serverError.requestId && (
                <p className="mt-1 text-xs">Mã yêu cầu: {serverError.requestId}</p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <Link to="/admin" className={secondaryButtonClass()}>
              ← Về tổng quan
            </Link>
            <button type="submit" disabled={isSubmitting} className={primaryButtonClass()}>
              {isSubmitting ? (
                <>
                  <Spinner />
                  Đang đổi…
                </>
              ) : (
                'Đổi mật khẩu'
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

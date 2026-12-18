import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import BrandLogo from '../components/BrandLogo.jsx';
import { EyeIcon, EyeOffIcon } from '../components/icons.jsx';
import { useSite } from '../site/site-context.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { loginSchema } from '../validation/login.js';

const TITLE = 'Đăng nhập quản trị — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Trang đăng nhập dành cho chủ quán Cà phê Nhà Gỗ để quản lý nội dung website.';
const FIELD_NAMES = ['email', 'password'];

const inputClass = (invalid) =>
  `block min-h-12 w-full rounded-sm border bg-surface px-3 text-base text-ink transition-colors placeholder:text-muted/60 ${
    invalid ? 'border-danger' : 'border-line hover:border-brand-300'
  }`;

/** Chỉ quay lại đường dẫn nội bộ thuộc /admin, tránh open-redirect qua `state.from`. */
function resolveFrom(state) {
  const candidate = typeof state?.from === 'string' ? state.from : '';
  const isAdminPath = /^\/admin(?:\/|\?|#|$)/.test(candidate);
  return isAdminPath && !candidate.startsWith('/admin/login') ? candidate : '/admin';
}

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}

/**
 * Trang đăng nhập quản trị (WBS 4.6, 0.2 F06.1).
 * Gọi `POST /api/auth/login` thật; token lưu ở `tokenStore` để reload vẫn giữ phiên.
 * Sai 5 lần, tài khoản bị khoá 15 phút -> server trả 429, hiện nguyên văn thông báo.
 */
export default function AdminLoginPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const { status, login } = useAuth();
  const site = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);

  const from = resolveFrom(location.state);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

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

    try {
      await login({ email: values.email, password: values.password });
      navigate(from, { replace: true });
    } catch (error) {
      if (applyServerDetails(error)) return;

      setServerError({
        message: error.message || 'Đăng nhập không thành công. Vui lòng thử lại.',
        requestId: error.requestId,
      });
    }
  }

  if (status === 'checking') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-900 px-4 py-10">
        <section
          role="status"
          aria-live="polite"
          className="w-full max-w-md rounded-lg bg-surface p-6 text-center shadow-lg sm:p-8"
        >
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="mt-5 text-xl">Đang kiểm tra phiên đăng nhập…</h1>
          <p className="mt-2 text-sm text-muted">Chờ một chút để xác nhận tài khoản quản trị.</p>
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-6 w-6 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
          />
        </section>
      </main>
    );
  }

  if (status === 'authenticated') {
    return <Navigate to={from} replace />;
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-brand-900 px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-brand-700/30 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl"
      />

      <section className="relative w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-lg sm:p-8">
        <div className="flex justify-center">
          <Link
            to="/"
            aria-label="Cà phê Nhà Gỗ — về trang chủ"
            className="inline-flex min-h-11 items-center justify-center rounded-md"
          >
            <BrandLogo />
          </Link>
        </div>

        <p className="mt-5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          Khu quản trị
        </p>
        <h1 className="mt-1 text-center text-2xl">Đăng nhập quản trị</h1>
        <p className="mt-2 text-center text-sm text-muted">
          Dùng tài khoản của chủ quán để quản lý nội dung website.
        </p>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="admin@nhago.vn"
              aria-required="true"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className={`mt-1.5 ${inputClass(errors.email)}`}
              {...register('email')}
            />
            <FieldError id="login-email-error" message={errors.email?.message} />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold">
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                aria-required="true"
                aria-invalid={errors.password ? 'true' : 'false'}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                className={`${inputClass(errors.password)} pr-12`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                aria-pressed={showPassword}
                aria-controls="login-password"
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-sm text-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>
            <FieldError id="login-password-error" message={errors.password?.message} />
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-bg p-4 text-sm text-danger"
            >
              <p className="font-semibold">{serverError.message}</p>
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
                Đang đăng nhập…
              </>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Quên mật khẩu? Liên hệ{' '}
          <a href={site.phone.href} className="font-semibold">
            {site.phone.display}
          </a>{' '}
          để được cấp lại.
        </p>

        <Link
          to="/"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
        >
          ← Về trang chủ
        </Link>
      </section>
    </main>
  );
}

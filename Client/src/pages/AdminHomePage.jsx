import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import { ChatIcon, RefreshIcon, SettingsIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { formatDateTime } from '../utils/format.js';
import { secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Tổng quan quản trị — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Khu quản trị dành cho chủ quán Cà phê Nhà Gỗ.';

const INITIAL = { status: 'loading', data: null, message: '', requestId: '' };

function InfoCard({ label, value }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className="mt-1 break-words font-medium text-ink">{value}</dd>
    </div>
  );
}

function StatCard({ label, value, tone = 'default', to, linkLabel }) {
  const color =
    tone === 'warning' ? 'text-warning' : tone === 'brand' ? 'text-brand-700' : 'text-ink';

  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className={`mt-1 text-3xl font-semibold tabular-nums ${color}`}>{value}</p>
      {to && (
        <Link
          to={to}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 hover:underline"
        >
          {linkLabel || 'Xem chi tiết'}
        </Link>
      )}
    </div>
  );
}

/**
 * Dashboard quản trị (F06.2, nâng cấp ở WBS 4.8).
 * Gọi `GET /api/dashboard` để lấy số món, số nhóm, số tin chưa đọc và 5 tin mới nhất;
 * vẫn giữ thông tin tài khoản/phiên và các lối tắt quản lý.
 */
export default function AdminHomePage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const { user } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api
      .getDashboard()
      .then((data) => {
        if (cancelled) return;
        setState({ status: 'ready', data, message: '', requestId: '' });
      })
      .catch((error) => {
        if (cancelled) return;
        setState((previous) => ({
          ...previous,
          status: 'error',
          message: error.message,
          requestId: error.requestId,
        }));
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setRefreshing(true);
    setState((previous) =>
      previous.status === 'ready' ? previous : { ...previous, status: 'loading' },
    );
    setAttempt((value) => value + 1);
  }, []);

  const latestMessages = Array.isArray(state.data?.latestMessages) ? state.data.latestMessages : [];

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 lg:py-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Khu quản trị
          </p>
          <h1 className="mt-2 text-3xl leading-tight lg:text-4xl">
            Xin chào, {user?.name || 'quản trị viên'}
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Bạn đang đăng nhập bằng <span className="font-semibold text-ink">{user?.email}</span>.
            Đây là khu vực riêng của chủ quán; mở trang này khi chưa đăng nhập sẽ được đưa về trang
            đăng nhập.
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={refreshing}
          className={secondaryButtonClass()}
        >
          <RefreshIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {state.status === 'loading' && (
        <div aria-busy="true" className="mt-8">
          <p role="status" className="sr-only">
            Đang tải tổng quan quản trị…
          </p>
          <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-lg border border-line bg-surface"
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="mt-4 h-52 animate-pulse rounded-lg border border-line bg-surface"
          />
        </div>
      )}

      {state.status === 'error' && (
        <>
          <div
            role="alert"
            className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
          >
            <p className="font-semibold">Chưa tải được tổng quan quản trị.</p>
            <p className="mt-1">{state.message}</p>
            {state.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {state.requestId}</p>}
            <button
              type="button"
              onClick={reload}
              className="mt-4 inline-flex min-h-11 items-center rounded-md border border-danger/30 bg-surface px-4 font-semibold text-danger"
            >
              Thử lại
            </button>
          </div>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <InfoCard label="Tài khoản" value={user?.email || '—'} />
            <InfoCard
              label="Vai trò"
              value={user?.role === 'admin' ? 'Quản trị viên' : (user?.role ?? '—')}
            />
            <InfoCard label="Đăng nhập gần nhất" value={formatDateTime(user?.lastLoginAt)} />
            <InfoCard label="Phiên đăng nhập" value="JWT · hết hạn sau 7 ngày" />
          </dl>
        </>
      )}

      {state.status === 'ready' && state.data && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Món trong menu"
              value={state.data.items ?? 0}
              tone="brand"
              to="/admin/mon"
              linkLabel="Quản lý món"
            />
            <StatCard
              label="Nhóm món"
              value={state.data.categories ?? 0}
              to="/admin/nhom-mon"
              linkLabel="Quản lý nhóm món"
            />
            <StatCard
              label="Tin nhắn chưa đọc"
              value={state.data.unreadMessages ?? 0}
              tone={state.data.unreadMessages > 0 ? 'warning' : 'default'}
              to="/admin/tin-nhan"
              linkLabel="Quản lý tin nhắn"
            />
          </div>

          <section
            aria-labelledby="tin-nhan-moi-nhat"
            className="mt-4 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 id="tin-nhan-moi-nhat" className="flex items-center gap-2 text-xl">
                  <ChatIcon className="h-5 w-5 text-brand-600" />
                  Tin nhắn mới nhất
                </h2>
                <p className="mt-1 text-sm text-muted">
                  5 tin khách gửi gần đây qua trang “Liên hệ”.
                </p>
              </div>
              <Link
                to="/admin/tin-nhan"
                className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
              >
                Quản lý tin nhắn
              </Link>
            </div>

            {latestMessages.length === 0 ? (
              <p className="mt-4 rounded-md border border-dashed border-line bg-canvas p-4 text-sm text-muted">
                Chưa có tin nhắn nào. Tin khách gửi qua trang “Liên hệ” sẽ hiện ở đây.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line rounded-md border border-line">
                {latestMessages.map((message) => {
                  const unread = !message.isRead;
                  const text = String(message.content ?? '');
                  const preview = text.length > 140 ? `${text.slice(0, 140).trimEnd()}…` : text;

                  return (
                    <li key={message.id}>
                      <Link
                        to="/admin/tin-nhan"
                        className="block p-4 transition-colors hover:bg-brand-50 focus-visible:bg-brand-50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                            {message.name}
                            <span
                              className={`rounded-pill px-2 py-0.5 text-xs font-semibold ${
                                unread ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success'
                              }`}
                            >
                              {unread ? 'Chưa đọc' : 'Đã đọc'}
                            </span>
                          </p>
                          <p className="text-xs text-muted">{formatDateTime(message.createdAt)}</p>
                        </div>
                        <p className="mt-1 text-sm text-muted">{preview}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <InfoCard label="Tài khoản" value={user?.email || '—'} />
            <InfoCard
              label="Vai trò"
              value={user?.role === 'admin' ? 'Quản trị viên' : (user?.role ?? '—')}
            />
            <InfoCard label="Đăng nhập gần nhất" value={formatDateTime(user?.lastLoginAt)} />
            <InfoCard label="Phiên đăng nhập" value="JWT · hết hạn sau 7 ngày" />
          </dl>
        </>
      )}

      <section
        aria-labelledby="bao-mat-tai-khoan"
        className="mt-8 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 id="bao-mat-tai-khoan" className="text-xl">
          Bảo mật tài khoản
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Đổi mật khẩu đăng nhập quản trị. Sau khi đổi, các thiết bị khác đang đăng nhập bằng mật
          khẩu cũ sẽ tự đăng xuất.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/doi-mat-khau"
            className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Đổi mật khẩu quản trị
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="quan-ly-noi-dung"
        className="mt-8 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 id="quan-ly-noi-dung" className="text-xl">
          Quản lý menu
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Thêm, sửa, xoá món và nhóm món. Thay đổi được lưu ngay vào cơ sở dữ liệu và hiện trên
          website công khai.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/mon"
            className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Quản lý món
          </Link>
          <Link
            to="/admin/nhom-mon"
            className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Quản lý nhóm món
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            Xem website công khai
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="quan-ly-thu-vien"
        className="mt-4 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 id="quan-ly-thu-vien" className="text-xl">
          Thư viện ảnh
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Tải ảnh lên, đặt chú thích và thứ tự. Ảnh đang hiển thị xuất hiện trên trang “Thư viện
          ảnh” của website.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/thu-vien"
            className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Quản lý thư viện
          </Link>
          <Link
            to="/thu-vien"
            className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Xem trang Thư viện
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="quan-ly-lich-hen"
        className="mt-4 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 id="quan-ly-lich-hen" className="text-xl">
          Lịch hẹn
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Theo dõi lịch khách gửi qua trang “Đặt lịch hẹn”, xác nhận, hoàn tất hoặc huỷ. Khung giờ
          đang chờ/đã xác nhận sẽ tự chặn khách khác đặt trùng.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/lich-hen"
            className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Quản lý lịch hẹn
          </Link>
          <Link
            to="/dat-lich"
            className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Xem trang Đặt lịch
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="quan-ly-tin-nhan-cai-dat"
        className="mt-4 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 id="quan-ly-tin-nhan-cai-dat" className="text-xl">
          Tin nhắn &amp; cài đặt cơ sở
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Đọc và xoá tin nhắn khách gửi từ trang Liên hệ; cập nhật tên quán, liên hệ, logo và giờ mở
          cửa hiển thị trên toàn website.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/tin-nhan"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <ChatIcon className="h-4 w-4" />
            Quản lý tin nhắn
          </Link>
          <Link
            to="/admin/cai-dat"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            <SettingsIcon className="h-4 w-4" />
            Cài đặt cơ sở
          </Link>
        </div>
      </section>
    </section>
  );
}

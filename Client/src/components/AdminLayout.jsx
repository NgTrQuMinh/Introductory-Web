import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import { useSite } from '../site/site-context.js';
import BrandLogo from './BrandLogo.jsx';
import { ArrowUpRightIcon, LogoutIcon } from './icons.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', end: true },
  { to: '/admin/mon', label: 'Món' },
  { to: '/admin/nhom-mon', label: 'Nhóm món' },
  { to: '/admin/thu-vien', label: 'Thư viện' },
  { to: '/admin/lich-hen', label: 'Lịch hẹn' },
  { to: '/admin/tin-nhan', label: 'Tin nhắn' },
  { to: '/admin/cai-dat', label: 'Cài đặt' },
  { to: '/admin/doi-mat-khau', label: 'Đổi mật khẩu' },
];

function navClass({ isActive }) {
  return [
    'inline-flex min-h-11 shrink-0 items-center border-b-2 px-3 text-sm font-semibold transition-colors',
    isActive
      ? 'border-brand-600 text-brand-700'
      : 'border-transparent text-muted hover:border-brand-300 hover:text-brand-700',
  ].join(' ');
}

/**
 * Khung khu quản trị (WBS 4.6): thanh trên cùng + nội dung, KHÔNG dùng header/footer
 * công khai. Chỉ được render bên trong `ProtectedRoute` nên luôn có admin đăng nhập.
 */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const site = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  // Trên màn hẹp thanh nav cuộn ngang: đưa tab đang mở vào giữa vùng nhìn thấy để không bị khuất.
  useEffect(() => {
    const container = navRef.current;
    if (!container) return undefined;

    let cancelled = false;
    const alignActive = () => {
      if (cancelled) return;
      const active = container.querySelector('[aria-current="page"]');
      if (!active) return;

      if (container.scrollWidth <= container.clientWidth) {
        container.scrollLeft = 0;
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const activeLeft = activeRect.left - containerRect.left + container.scrollLeft;
      container.scrollLeft = Math.max(
        0,
        activeLeft - (container.clientWidth - activeRect.width) / 2,
      );
    };

    alignActive();
    // Font web tải xong hoặc xoay màn hình có thể đổi độ rộng tab -> căn lại.
    document.fonts?.ready.then(alignActive);
    window.addEventListener('resize', alignActive);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', alignActive);
    };
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <a
        href="#noi-dung-quan-tri"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-md"
      >
        Bỏ qua điều hướng
      </a>

      <header className="bg-brand-900 text-brand-100">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 lg:h-16">
          <Link
            to="/admin"
            aria-label={`${site.name} — tổng quan quản trị`}
            className="flex min-h-11 items-center gap-2 rounded-md"
          >
            <BrandLogo tone="light" />
            <span className="hidden rounded-pill border border-brand-600/70 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-brand-200 sm:inline">
              Quản trị
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/"
              className="hidden min-h-11 items-center gap-1 rounded-md px-2 text-sm text-brand-200 hover:bg-brand-800 hover:text-white sm:inline-flex"
            >
              Xem website
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>

            <span className="hidden max-w-[12rem] truncate text-sm text-brand-100/80 md:block">
              {user?.name}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-brand-100 hover:bg-brand-800 hover:text-white"
            >
              <LogoutIcon className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <nav aria-label="Điều hướng quản trị" className="border-b border-line bg-surface">
        <div
          ref={navRef}
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main id="noi-dung-quan-tri" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted">
          <span>Khu quản trị {site.name}</span>
          <span>Chỉ dành cho chủ quán · Phiên đăng nhập 7 ngày</span>
        </div>
      </footer>
    </div>
  );
}

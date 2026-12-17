import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import BrandLogo from './BrandLogo.jsx';
import { ArrowUpRightIcon, LogoutIcon } from './icons.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', end: true },
  { to: '/admin/mon', label: 'Món' },
  { to: '/admin/nhom-mon', label: 'Nhóm món' },
  { to: '/admin/thu-vien', label: 'Thư viện' },
  { to: '/admin/lich-hen', label: 'Lịch hẹn' },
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
  const navigate = useNavigate();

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
            aria-label="Cà phê Nhà Gỗ — tổng quan quản trị"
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
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden">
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
          <span>Khu quản trị Cà phê Nhà Gỗ</span>
          <span>Chỉ dành cho chủ quán · Phiên đăng nhập 7 ngày</span>
        </div>
      </footer>
    </div>
  );
}

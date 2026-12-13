import { Link, useLocation } from 'react-router-dom';

import { usePageMeta } from '../hooks/usePageMeta.js';

const TITLE = 'Không tìm thấy trang quản trị — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Đường dẫn quản trị chưa được xây dựng.';

/**
 * Route con `/admin/*` không tồn tại. Vẫn nằm trong ProtectedRoute + AdminLayout
 * nên người lạ không xem được khung quản trị.
 */
export default function AdminNotFoundPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const location = useLocation();

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
        404 · Khu quản trị
      </p>
      <h1 className="mt-2 text-3xl leading-tight">Trang quản trị này chưa có</h1>
      <p className="mt-4 text-muted">
        Đường dẫn{' '}
        <code className="rounded-sm bg-neutral-100 px-1.5 py-0.5">{location.pathname}</code> không
        tồn tại. Bạn có thể mở <strong>Quản lý món</strong> hoặc <strong>Quản lý nhóm món</strong>{' '}
        từ thanh điều hướng phía trên.
      </p>
      <Link
        to="/admin"
        className="mt-8 inline-flex min-h-11 items-center rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
      >
        Về tổng quan quản trị
      </Link>
    </section>
  );
}

import { Link } from 'react-router-dom';

import { useAuth } from '../auth/auth-context.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { formatDateTime } from '../utils/format.js';

const TITLE = 'Tổng quan quản trị — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Khu quản trị dành cho chủ quán Cà phê Nhà Gỗ.';

function InfoCard({ label, value }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className="mt-1 break-words font-medium text-ink">{value}</dd>
    </div>
  );
}

/**
 * Trang đích sau khi đăng nhập (WBS 4.6). Chỉ hiển thị thông tin phiên thật;
 * các bảng quản lý món/nhóm món thuộc WBS 4.7.
 */
export default function AdminHomePage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 lg:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
        Khu quản trị
      </p>
      <h1 className="mt-2 text-3xl leading-tight lg:text-4xl">
        Xin chào, {user?.name || 'quản trị viên'}
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Bạn đang đăng nhập bằng <span className="font-semibold text-ink">{user?.email}</span>. Đây
        là khu vực riêng của chủ quán; mở trang này khi chưa đăng nhập sẽ được đưa về trang đăng
        nhập.
      </p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <InfoCard label="Tài khoản" value={user?.email || '—'} />
        <InfoCard
          label="Vai trò"
          value={user?.role === 'admin' ? 'Quản trị viên' : (user?.role ?? '—')}
        />
        <InfoCard label="Đăng nhập gần nhất" value={formatDateTime(user?.lastLoginAt)} />
        <InfoCard label="Phiên đăng nhập" value="JWT · hết hạn sau 7 ngày" />
      </dl>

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
    </section>
  );
}

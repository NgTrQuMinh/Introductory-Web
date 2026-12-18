import { Link } from 'react-router-dom';

import { usePageMeta } from '../hooks/usePageMeta.js';

const TITLE = 'Không tìm thấy trang — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Đường dẫn không tồn tại hoặc đã thay đổi. Quay về trang chủ Cà phê Nhà Gỗ để xem menu, giờ mở cửa và thông tin liên hệ.';

export default function NotFoundPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, follow' });

  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-heading text-6xl font-semibold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl">Không tìm thấy trang này</h1>
      <p className="mt-3 text-muted">
        Đường dẫn có thể đã đổi hoặc bị gõ sai. Quay về trang chủ để tiếp tục xem quán.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
      >
        Về trang chủ
      </Link>
    </section>
  );
}

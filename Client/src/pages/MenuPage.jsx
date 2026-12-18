import MenuBrowser from '../components/MenuBrowser.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSite } from '../site/site-context.js';

const TITLE = 'Menu — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Menu cà phê rang tại quán, trà trái cây theo mùa và bánh nướng mỗi sáng tại Cà phê Nhà Gỗ. Giá cập nhật từ quán, xem theo từng nhóm món.';

/**
 * Trang Menu / Dịch vụ (WBS 4.4, 0.2 F03).
 * Toàn bộ nhóm món và món lấy từ API — sửa trong trang quản trị rồi tải lại là thấy ngay.
 */
export default function MenuPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });
  const site = useSite();

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Thực đơn
          </p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Menu của Nhà Gỗ</h1>
          <p className="mt-4 max-w-2xl text-muted">
            {site.tagline} Giá cập nhật từ quán; món có thể tạm hết trong ngày, bạn{' '}
            <a href={site.phone.href} className="font-semibold">
              gọi {site.phone.display}
            </a>{' '}
            để kiểm tra trước.
          </p>
        </div>
      </section>

      <MenuBrowser />
    </>
  );
}

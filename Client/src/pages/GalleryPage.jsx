import GalleryGrid from '../components/GalleryGrid.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSite } from '../site/site-context.js';

const TITLE = 'Thư viện ảnh — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Thư viện ảnh Cà phê Nhà Gỗ: không gian quán, góc ngồi, đồ uống và bánh nướng mỗi sáng. Ảnh do quán cập nhật.';

/**
 * Trang Thư viện ảnh công khai (WBS 5.4, 0.2 F09).
 * Ảnh lấy từ `GET /api/gallery` — quản lý trong `/admin/thu-vien`.
 */
export default function GalleryPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });
  const site = useSite();

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Hình ảnh
          </p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Thư viện ảnh Nhà Gỗ</h1>
          <p className="mt-4 max-w-2xl text-muted">
            {site.tagline} Những góc quán, ly nước và mẻ bánh mới nhất — bấm vào ảnh để xem lớn.
          </p>
        </div>
      </section>

      <GalleryGrid />
    </>
  );
}

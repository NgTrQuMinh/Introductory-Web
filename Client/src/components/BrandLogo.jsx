import { useSite } from '../site/site-context.js';
import { CoffeeBeanIcon } from './icons.jsx';

/**
 * Logo theo phương án dự phòng ở WBS 1.1 mục 2.2:
 * "chữ Nhà Gỗ font Lora 600 + biểu tượng hạt cà phê tối giản".
 * Khi chủ quán cấu hình logo trong `/admin/cai-dat` (F06.5) thì hiển thị ảnh thay chữ.
 */
export default function BrandLogo({ tone = 'dark', className = '' }) {
  const site = useSite();
  const light = tone === 'light';

  if (site.logo) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`}>
        <img src={site.logo} alt={site.name} className="h-8 w-auto max-w-[10rem] object-contain" />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <CoffeeBeanIcon
        className={`h-7 w-7 shrink-0 ${light ? 'text-brand-200' : 'text-brand-600'}`}
      />
      <span
        className={`font-heading text-[1.0625rem] font-semibold leading-tight ${
          light ? 'text-white' : 'text-ink'
        }`}
      >
        {site.name}
      </span>
    </span>
  );
}

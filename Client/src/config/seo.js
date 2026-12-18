/**
 * Cấu hình SEO dùng chung cho client và Vite build.
 * Tệp này cố ý không đọc `import.meta.env` để Vite config (chạy trong Node)
 * cũng import được khi sinh sitemap.
 */

/** Các route công khai được đưa vào sitemap; khớp với `App.jsx` và `navigation.js`. */
export const PUBLIC_ROUTE_PATHS = [
  '/',
  '/gioi-thieu',
  '/menu',
  '/thu-vien',
  '/dat-lich',
  '/lien-he',
];

/**
 * Chuẩn hoá URL gốc của website (ví dụ `https://caphenhago.vn/` → `https://caphenhago.vn`).
 * Trả về chuỗi rỗng nếu chưa cấu hình hoặc không phải URL http(s) hợp lệ.
 */
export function normalizeSiteUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

/** Bỏ dấu `/` cuối ở đường dẫn (trừ trang chủ) để canonical không bị trùng nội dung. */
export function normalizePath(pathname) {
  const raw = String(pathname ?? '/').trim() || '/';
  const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
  if (withLeadingSlash === '/') return '/';
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

/** Ghép URL gốc với đường dẫn; trả về `null` khi chưa cấu hình URL gốc. */
export function absoluteUrl(siteUrl, pathname = '/') {
  const base = normalizeSiteUrl(siteUrl);
  if (!base) return null;
  const path = normalizePath(pathname);
  return path === '/' ? `${base}/` : `${base}${path}`;
}

/** Sinh nội dung sitemap.xml; trả về `null` khi chưa có URL gốc. */
export function buildSitemapXml(siteUrl, paths = PUBLIC_ROUTE_PATHS) {
  const base = normalizeSiteUrl(siteUrl);
  if (!base) return null;

  const urls = paths
    .map((pathname) => `  <url>\n    <loc>${absoluteUrl(base, pathname)}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

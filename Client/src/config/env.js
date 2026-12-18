/**
 * Đọc biến môi trường của Vite tại một chỗ duy nhất.
 * Vite chỉ nhúng biến có tiền tố VITE_ vào bundle, nên không đặt bí mật ở đây.
 */

import { normalizeSiteUrl } from './seo.js';

const FALLBACK_API_URL = '/api';
const FALLBACK_APP_NAME = 'Cà phê Nhà Gỗ';

function clean(value, fallback) {
  const text = String(value ?? '').trim();
  return text || fallback;
}

/** `/api/` → `/api`, để không sinh URL kiểu `//health`. */
function trimTrailingSlash(url) {
  return url.replace(/\/+$/, '');
}

export const API_URL = trimTrailingSlash(clean(import.meta.env.VITE_API_URL, FALLBACK_API_URL));
export const APP_NAME = clean(import.meta.env.VITE_APP_NAME, FALLBACK_APP_NAME);

/**
 * URL công khai của website, dùng cho canonical/og:url/sitemap.
 * Để trống khi chưa có tên miền chính thức — xem `Client/.env.example`.
 */
export const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL);

export const IS_DEV = Boolean(import.meta.env.DEV);

/** Dùng cho chân trang và thông báo lỗi cấu hình. */
export const IS_RELATIVE_API = API_URL.startsWith('/');

if (IS_DEV) {
  // Giúp nhìn thấy ngay web đang gọi API ở đâu khi mở DevTools Console.
  console.info(`[api] ${API_URL}`);
}

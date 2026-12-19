import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Đưa trang mới về đầu khi đổi route (bấm link trong footer/header...).
 * Dùng `behavior: 'instant'` để không bị CSS `scroll-behavior: smooth` làm chậm.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

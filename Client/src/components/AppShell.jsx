import { Outlet } from 'react-router-dom';

import SiteFooter from './SiteFooter.jsx';
import SiteHeader from './SiteHeader.jsx';

/**
 * Layout dùng chung cho mọi trang công khai (WBS 4.2):
 * header dính + nội dung + footer đầy đủ.
 * Trang quản trị cố ý nằm ngoài layout này (xem App.jsx).
 */
export default function AppShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-md"
      >
        Bỏ qua điều hướng
      </a>

      <SiteHeader />

      <main id="noi-dung" className="min-h-[calc(100svh_-_3.5rem)] flex-1">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  );
}

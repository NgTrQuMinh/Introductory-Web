import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { AuthProvider } from './auth/AuthProvider.jsx';
import AppShell from './components/AppShell.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AppointmentPage from './pages/AppointmentPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { SiteProvider } from './site/SiteProvider.jsx';

// Biểu mẫu Liên hệ/Đặt lịch (react-hook-form + zod) được tách lazy bên trong trang
// để phần tiêu đề trang vẫn hiển thị ngay, không chờ tải thư viện biểu mẫu.
// Khu quản trị tách khỏi gói tải ban đầu của khách xem web công khai.
const ProtectedRoute = lazy(() => import('./auth/ProtectedRoute.jsx'));
const AdminLayout = lazy(() => import('./components/AdminLayout.jsx'));
const AdminHomePage = lazy(() => import('./pages/AdminHomePage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'));
const AdminNotFoundPage = lazy(() => import('./pages/AdminNotFoundPage.jsx'));
const AdminItemsPage = lazy(() => import('./pages/AdminItemsPage.jsx'));
const AdminCategoriesPage = lazy(() => import('./pages/AdminCategoriesPage.jsx'));
const AdminGalleryPage = lazy(() => import('./pages/AdminGalleryPage.jsx'));
const AdminAppointmentsPage = lazy(() => import('./pages/AdminAppointmentsPage.jsx'));
const AdminMessagesPage = lazy(() => import('./pages/AdminMessagesPage.jsx'));
const AdminSettingsPage = lazy(() => import('./pages/AdminSettingsPage.jsx'));
const AdminChangePasswordPage = lazy(() => import('./pages/AdminChangePasswordPage.jsx'));

function RouteFallback() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center gap-3 bg-canvas px-4 text-sm text-muted"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
      />
      Đang tải…
    </main>
  );
}

/**
 * Sơ đồ route theo WBS 1.1 (sitemap):
 *   /              trang chủ
 *   /gioi-thieu    giới thiệu
 *   /menu          menu
 *   /thu-vien      thư viện ảnh (WBS 5.4)
 *   /dat-lich      đặt lịch hẹn (WBS 5.5)
 *   /lien-he       liên hệ
 *   /admin/login   đăng nhập quản trị (công khai)
 *   /admin         tổng quan
 *   /admin/mon     quản lý món (WBS 4.7)
 *   /admin/nhom-mon quản lý nhóm món (WBS 4.7)
 *   /admin/thu-vien quản lý thư viện ảnh (WBS 5.4)
 *   /admin/lich-hen quản lý lịch hẹn (WBS 5.5)
 *   /admin/tin-nhan quản lý tin nhắn liên hệ (F06.4, WBS 4.8)
 *   /admin/cai-dat  cài đặt thông tin cơ sở (F06.5, WBS 4.8)
 *   /admin/doi-mat-khau đổi mật khẩu quản trị (WBS 8.2)
 *   /admin/*       khu quản trị, bắt buộc đăng nhập (WBS 4.6)
 * Trang chủ/Giới thiệu xong ở 4.3; Menu 4.4; Liên hệ 4.5; đăng nhập + bảo vệ route 4.6; CRUD 4.7.
 */
export default function App() {
  return (
    <SiteProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<HomePage />} />
                <Route path="gioi-thieu" element={<AboutPage />} />
                <Route path="menu" element={<MenuPage />} />
                <Route path="thu-vien" element={<GalleryPage />} />
                <Route path="dat-lich" element={<AppointmentPage />} />
                <Route path="lien-he" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="admin/login" element={<AdminLoginPage />} />

              <Route element={<ProtectedRoute />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminHomePage />} />
                  <Route path="mon" element={<AdminItemsPage />} />
                  <Route path="nhom-mon" element={<AdminCategoriesPage />} />
                  <Route path="thu-vien" element={<AdminGalleryPage />} />
                  <Route path="lich-hen" element={<AdminAppointmentsPage />} />
                  <Route path="tin-nhan" element={<AdminMessagesPage />} />
                  <Route path="cai-dat" element={<AdminSettingsPage />} />
                  <Route path="doi-mat-khau" element={<AdminChangePasswordPage />} />
                  <Route path="*" element={<AdminNotFoundPage />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </SiteProvider>
  );
}

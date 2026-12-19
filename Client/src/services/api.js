import { http } from './http.js';

/**
 * Server trả `{ success: true, data: ... }` (WBS 0.2 mục 8) — lớp này bóc `data`
 * để component chỉ làm việc với dữ liệu thật.
 */
function unwrap(response) {
  return response.data?.data ?? response.data;
}

export const api = {
  /** GET /api/health — dùng cho trang chủ kiểm tra kết nối (có thể truyền AbortSignal). */
  health: async (signal) => unwrap(await http.get('/health', { signal })),

  /** GET /api/categories?includeInactive= — khách chỉ thấy nhóm đang hiển thị. */
  listCategories: async (params) => unwrap(await http.get('/categories', { params })),

  /** GET /api/items?category=&q=&page=&limit=&includeInactive= */
  listItems: async (params) => unwrap(await http.get('/items', { params })),

  /** Ghi món (WBS 4.7) — cần token admin. */
  createItem: async (payload) => unwrap(await http.post('/items', payload)),
  updateItem: async (id, payload) => unwrap(await http.put(`/items/${id}`, payload)),
  deleteItem: async (id) => unwrap(await http.delete(`/items/${id}`)),

  /** Ghi nhóm món (WBS 4.7) — cần token admin. */
  createCategory: async (payload) => unwrap(await http.post('/categories', payload)),
  updateCategory: async (id, payload) => unwrap(await http.put(`/categories/${id}`, payload)),
  deleteCategory: async (id) => unwrap(await http.delete(`/categories/${id}`)),

  /** POST /api/contact — lưu tin nhắn liên hệ vào `messages` (WBS 5.1). */
  sendContact: async (payload) => unwrap(await http.post('/contact', payload)),

  /** POST /api/upload — tải một ảnh JPG/PNG/WebP lên máy chủ, trả `{ url, filename, ... }` (WBS 5.3). */
  uploadImage: async (file) => {
    const form = new FormData();
    form.append('image', file);
    return unwrap(
      await http.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
    );
  },

  /** Thư viện ảnh (WBS 5.4): khách chỉ thấy ảnh đang hiện; admin thêm `includeInactive=true`. */
  listGallery: async (params) => unwrap(await http.get('/gallery', { params })),
  createGallery: async (payload) => unwrap(await http.post('/gallery', payload)),
  updateGallery: async (id, payload) => unwrap(await http.put(`/gallery/${id}`, payload)),
  deleteGallery: async (id) => unwrap(await http.delete(`/gallery/${id}`)),

  /** Đặt lịch hẹn (WBS 5.5): khách gửi form công khai; admin xem + đổi trạng thái. */
  createAppointment: async (payload) => unwrap(await http.post('/appointments', payload)),
  listAppointments: async (params) => unwrap(await http.get('/appointments', { params })),
  updateAppointmentStatus: async (id, status) =>
    unwrap(await http.patch(`/appointments/${id}/status`, { status })),

  /** Quản lý tin nhắn liên hệ (F06.4, WBS 4.8) — cần token admin. */
  listMessages: async (params) => unwrap(await http.get('/messages', { params })),
  getMessage: async (id) => unwrap(await http.get(`/messages/${id}`)),
  markMessageRead: async (id) => unwrap(await http.patch(`/messages/${id}/read`)),
  deleteMessage: async (id) => unwrap(await http.delete(`/messages/${id}`)),

  /** Tổng quan quản trị (F06.2, WBS 4.8) — cần token admin. */
  getDashboard: async () => unwrap(await http.get('/dashboard')),

  /** Cài đặt cơ sở (F06.5, WBS 4.8): GET công khai, PUT cần token admin. */
  getSettings: async () => unwrap(await http.get('/settings')),
  updateSettings: async (payload) => unwrap(await http.put('/settings', payload)),

  /** POST /api/auth/login */
  login: async (credentials) => unwrap(await http.post('/auth/login', credentials)),

  /** GET /api/auth/me — cần token. */
  me: async () => unwrap(await http.get('/auth/me')),

  /** PUT /api/auth/password — đổi mật khẩu, server trả token mới và thu hồi token cũ (WBS 8.2). */
  changePassword: async (payload) => unwrap(await http.put('/auth/password', payload)),
};

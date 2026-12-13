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

  /** POST /api/contact — gửi tin nhắn từ form liên hệ (API làm ở WBS 5.1). */
  sendContact: async (payload) => unwrap(await http.post('/contact', payload)),

  /** POST /api/auth/login */
  login: async (credentials) => unwrap(await http.post('/auth/login', credentials)),

  /** GET /api/auth/me — cần token. */
  me: async () => unwrap(await http.get('/auth/me')),
};

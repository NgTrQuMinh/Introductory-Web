import { useCallback, useEffect, useState } from 'react';

import { api } from '../services/api.js';

/**
 * Nạp danh mục + món cho khu quản trị (WBS 4.7), gồm cả mục đã ẩn.
 * `GET /api/items?includeInactive=true` yêu cầu token admin — `http.js` tự gắn.
 *
 * Sau khi thêm/sửa/ẩn, trang cập nhật tại chỗ bằng `mergeItem`/`hideItem` để
 * không phải tải lại toàn bộ danh sách; `reload` dành cho nút làm mới và Thử lại.
 */

const sortCategories = (list) =>
  [...list].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name), 'vi'),
  );

const sortItems = (list) =>
  [...list].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name), 'vi'),
  );

const INITIAL = {
  status: 'loading',
  categories: [],
  items: [],
  total: 0,
  message: '',
  requestId: '',
};

export function useAdminCatalogue() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.listCategories({ includeInactive: true }),
      api.listItems({ includeInactive: true, limit: 100 }),
    ])
      .then(([categoriesData, itemsData]) => {
        if (cancelled) return;
        const categories = Array.isArray(categoriesData) ? categoriesData : [];
        const items = Array.isArray(itemsData?.items) ? itemsData.items : [];
        setState({
          status: 'ready',
          categories: sortCategories(categories),
          items: sortItems(items),
          total: Number(itemsData?.total) || items.length,
          message: '',
          requestId: '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setState((previous) => ({
          ...previous,
          status: 'error',
          message: error.message,
          requestId: error.requestId,
        }));
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setRefreshing(true);
    // Đang có dữ liệu thì giữ nguyên danh sách, chỉ xoay nút "Làm mới".
    setState((previous) =>
      previous.status === 'ready' ? previous : { ...previous, status: 'loading' },
    );
    setAttempt((value) => value + 1);
  }, []);

  const mergeItem = useCallback((item) => {
    setState((previous) => {
      const exists = previous.items.some((entry) => entry.id === item.id);
      const items = exists
        ? previous.items.map((entry) => (entry.id === item.id ? item : entry))
        : [...previous.items, item];
      return { ...previous, items: sortItems(items), status: 'ready' };
    });
  }, []);

  const hideItem = useCallback((id) => {
    setState((previous) => ({
      ...previous,
      items: previous.items.map((entry) =>
        entry.id === id ? { ...entry, isActive: false } : entry,
      ),
    }));
  }, []);

  const mergeCategory = useCallback((category) => {
    setState((previous) => {
      const exists = previous.categories.some((entry) => entry.id === category.id);
      const categories = exists
        ? previous.categories.map((entry) => (entry.id === category.id ? category : entry))
        : [...previous.categories, category];
      return { ...previous, categories: sortCategories(categories), status: 'ready' };
    });
  }, []);

  const hideCategory = useCallback((id) => {
    setState((previous) => ({
      ...previous,
      categories: previous.categories.map((entry) =>
        entry.id === id ? { ...entry, isActive: false } : entry,
      ),
    }));
  }, []);

  return {
    ...state,
    refreshing,
    reload,
    mergeItem,
    hideItem,
    mergeCategory,
    hideCategory,
  };
}

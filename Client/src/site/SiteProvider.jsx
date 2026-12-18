import { useCallback, useEffect, useMemo, useState } from 'react';

import { api } from '../services/api.js';
import { SiteContext } from './site-context.js';
import { buildSite } from './site-view.js';

/**
 * Tải thông tin cơ sở từ `GET /api/settings` một lần khi mở web và cung cấp
 * cho toàn bộ giao diện công khai. Nếu API lỗi/chưa có dữ liệu thì dùng
 * nguyên `config/site.js` làm dự phòng — không chặn hiển thị trang.
 */
export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    api
      .getSettings()
      .then((data) => {
        if (!cancelled) setSettings(data);
      })
      .catch(() => {
        // Giữ fallback config/site.js khi API lỗi hoặc chưa chạy.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const site = useMemo(() => buildSite(settings), [settings]);
  const value = useMemo(() => ({ ...site, settings, refresh }), [site, settings, refresh]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

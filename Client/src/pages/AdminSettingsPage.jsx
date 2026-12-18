import { useCallback, useEffect, useState } from 'react';

import AdminNotice from '../components/AdminNotice.jsx';
import AdminSettingsForm from '../components/AdminSettingsForm.jsx';
import { RefreshIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { useSite } from '../site/site-context.js';
import { secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Cài đặt cơ sở — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Cập nhật tên quán, liên hệ, mạng xã hội, logo và giờ mở cửa.';

const INITIAL = { status: 'loading', settings: null, message: '', requestId: '' };

/**
 * Trang cài đặt thông tin cơ sở (F06.5, WBS 4.8, `/admin/cai-dat`).
 * - Tải `GET /api/settings`; lưu qua `PUT /api/settings` (cần đăng nhập).
 * - Lưu xong gọi `refresh()` của SiteProvider để đầu trang/chân trang/bản đồ
 *   công khai dùng dữ liệu mới ngay mà không phải tải lại trang.
 */
export default function AdminSettingsPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const { refresh } = useSite();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .getSettings()
      .then((data) => {
        if (cancelled) return;
        setState({ status: 'ready', settings: data, message: '', requestId: '' });
        setFormKey((value) => value + 1);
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
    setState((previous) =>
      previous.status === 'ready' ? previous : { ...previous, status: 'loading' },
    );
    setAttempt((value) => value + 1);
  }, []);

  async function handleSaved(saved) {
    setState((previous) => ({ ...previous, status: 'ready', settings: saved }));
    setFormKey((value) => value + 1);
    setNotice({
      tone: 'success',
      title: 'Đã lưu cài đặt cơ sở',
      message: 'Thông tin mới hiện ngay trên website công khai và ở khu quản trị.',
    });
    await refresh();
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Quản trị
          </p>
          <h1 className="mt-1 text-3xl leading-tight">Cài đặt cơ sở</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Thông tin dùng chung cho đầu trang, chân trang, bản đồ, giờ mở cửa và các trang công
            khai. Thay đổi lưu vào cơ sở dữ liệu và hiện ngay sau khi lưu.
          </p>
        </div>

        <button
          type="button"
          onClick={reload}
          disabled={refreshing}
          className={secondaryButtonClass()}
        >
          <RefreshIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {notice && (
        <div className="mt-6">
          <AdminNotice
            tone={notice.tone}
            title={notice.title}
            message={notice.message}
            requestId={notice.requestId}
            onDismiss={() => setNotice(null)}
          />
        </div>
      )}

      {state.status === 'loading' && (
        <div aria-busy="true" className="mt-8 space-y-3">
          <p role="status" className="sr-only">
            Đang tải cài đặt cơ sở…
          </p>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-16 animate-pulse rounded-lg border border-line bg-surface"
            />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được cài đặt cơ sở.</p>
          <p className="mt-1">{state.message}</p>
          {state.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {state.requestId}</p>}
          <button
            type="button"
            onClick={reload}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-danger/30 bg-surface px-4 font-semibold text-danger"
          >
            Thử lại
          </button>
        </div>
      )}

      {state.status === 'ready' && state.settings && (
        <div className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-sm sm:p-6">
          <AdminSettingsForm
            key={formKey}
            settings={state.settings}
            onSaved={handleSaved}
            onCancel={reload}
          />
        </div>
      )}
    </section>
  );
}

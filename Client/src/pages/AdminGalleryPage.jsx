import { useCallback, useEffect, useState } from 'react';

import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx';
import AdminDialog from '../components/AdminDialog.jsx';
import AdminGalleryForm from '../components/AdminGalleryForm.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import AdminStatusBadge from '../components/AdminStatusBadge.jsx';
import { PencilIcon, PlusIcon, RefreshIcon, TrashIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Thư viện ảnh — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Thêm, sửa, ẩn ảnh trong thư viện công khai của Cà phê Nhà Gỗ.';

const sortPhotos = (list) =>
  [...list].sort(
    (a, b) =>
      (a.order ?? 0) - (b.order ?? 0) ||
      String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')),
  );

const INITIAL = { status: 'loading', photos: [], message: '', requestId: '' };

/**
 * Trang quản lý thư viện ảnh (WBS 5.4, F09).
 * - Tải cả ảnh đã ẩn (`?includeInactive=true`, cần token) để bật lại được.
 * - Thêm/sửa trong hộp thoại; ảnh mới tải lên qua `POST /api/upload` (WBS 5.3).
 * - Xoá = ẩn mềm (`DELETE /api/gallery/:id`), vẫn nằm trong danh sách quản trị.
 */
export default function AdminGalleryPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [toggleBusyId, setToggleBusyId] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .listGallery({ includeInactive: true })
      .then((data) => {
        if (cancelled) return;
        const photos = Array.isArray(data) ? data : [];
        setState({ status: 'ready', photos: sortPhotos(photos), message: '', requestId: '' });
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

  function mergePhoto(saved) {
    setState((previous) => {
      const exists = previous.photos.some((entry) => entry.id === saved.id);
      const photos = exists
        ? previous.photos.map((entry) => (entry.id === saved.id ? saved : entry))
        : [...previous.photos, saved];
      return { ...previous, photos: sortPhotos(photos), status: 'ready' };
    });
  }

  const counts = {
    total: state.photos.length,
    active: state.photos.filter((photo) => photo.isActive !== false).length,
    hidden: state.photos.filter((photo) => photo.isActive === false).length,
  };

  function openCreate() {
    setNotice(null);
    setForm({ mode: 'create', photo: null });
  }

  function openEdit(photo) {
    setNotice(null);
    setForm({ mode: 'edit', photo });
  }

  function handleSaved(saved, isEdit) {
    mergePhoto(saved);
    setForm(null);
    setNotice({
      title: isEdit ? 'Đã cập nhật ảnh' : 'Đã thêm ảnh vào thư viện',
      message: saved.caption ? `«${saved.caption}» đã được lưu.` : 'Ảnh đã được lưu.',
    });
  }

  function askDelete(photo) {
    setNotice(null);
    setDeleteError(null);
    setDeleting(photo);
  }

  async function confirmDelete() {
    if (!deleting) return;

    setDeleteBusy(true);
    setDeleteError(null);

    try {
      const saved = await api.deleteGallery(deleting.id);
      mergePhoto(saved);
      setNotice({
        title: 'Đã ẩn ảnh khỏi thư viện',
        message: 'Ảnh không còn hiện trên trang công khai nhưng vẫn nằm trong danh sách quản trị.',
      });
      setDeleting(null);
    } catch (error) {
      setDeleteError({ message: error.message, requestId: error.requestId });
    } finally {
      setDeleteBusy(false);
    }
  }

  async function restorePhoto(photo) {
    setNotice(null);
    setToggleBusyId(photo.id);

    try {
      const saved = await api.updateGallery(photo.id, { isActive: true });
      mergePhoto(saved);
      setNotice({ title: 'Đã hiện lại ảnh', message: 'Ảnh đã trở lại trang Thư viện công khai.' });
    } catch (error) {
      setNotice({
        tone: 'error',
        title: 'Chưa hiện lại được ảnh',
        message: error.message,
        requestId: error.requestId,
      });
    } finally {
      setToggleBusyId('');
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Quản trị
          </p>
          <h1 className="mt-1 text-3xl leading-tight">Thư viện ảnh</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Ảnh trong thư viện hiện trên trang công khai “Thư viện ảnh”. Tải ảnh lên, đặt chú thích
            và thứ tự; ảnh ẩn vẫn được giữ để bật lại.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={refreshing}
            className={secondaryButtonClass()}
          >
            <RefreshIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button type="button" onClick={openCreate} className={primaryButtonClass()}>
            <PlusIcon className="h-5 w-5" />
            Thêm ảnh
          </button>
        </div>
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
        <div aria-busy="true" className="mt-8">
          <p role="status" className="sr-only">
            Đang tải thư viện ảnh…
          </p>
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-56 animate-pulse rounded-lg border border-line bg-surface"
              />
            ))}
          </div>
        </div>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được thư viện ảnh.</p>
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

      {state.status === 'ready' && (
        <>
          <dl className="mt-6 grid grid-cols-3 gap-2 sm:max-w-md">
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Tổng</dt>
              <dd className="text-xl font-semibold tabular-nums">{counts.total}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Đang hiện</dt>
              <dd className="text-xl font-semibold tabular-nums text-success">{counts.active}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Đang ẩn</dt>
              <dd className="text-xl font-semibold tabular-nums text-muted">{counts.hidden}</dd>
            </div>
          </dl>

          {state.photos.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">Thư viện chưa có ảnh nào.</p>
              <p className="mt-1">
                Bấm “Thêm ảnh” để tải ảnh đầu tiên lên trang Thư viện công khai.
              </p>
            </div>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {state.photos.map((photo) => {
                const hidden = photo.isActive === false;
                const toggling = toggleBusyId === photo.id;

                return (
                  <li
                    key={photo.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
                  >
                    <div className="aspect-[4/3] w-full bg-neutral-100">
                      <img
                        src={photo.imageUrl}
                        alt={photo.caption || 'Ảnh thư viện'}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="min-w-0 flex-1 break-words font-heading text-base font-semibold leading-snug">
                          {photo.caption || 'Chưa có chú thích'}
                        </h2>
                        <AdminStatusBadge active={!hidden} />
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        Thứ tự {photo.order ?? 0} ·{' '}
                        <code className="break-all rounded-sm bg-neutral-100 px-1">
                          {photo.imageUrl}
                        </code>
                      </p>

                      <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                        <button
                          type="button"
                          onClick={() => openEdit(photo)}
                          className={secondaryButtonClass()}
                        >
                          <PencilIcon className="h-4 w-4" />
                          Sửa
                        </button>

                        {hidden ? (
                          <button
                            type="button"
                            onClick={() => restorePhoto(photo)}
                            disabled={toggling}
                            className={secondaryButtonClass()}
                          >
                            {toggling ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                            ) : (
                              <RefreshIcon className="h-4 w-4" />
                            )}
                            Hiện lại
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => askDelete(photo)}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-danger/30 bg-surface px-4 text-sm font-semibold text-danger hover:bg-danger-bg"
                          >
                            <TrashIcon className="h-4 w-4" />
                            Ẩn ảnh
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-6 text-xs text-muted">
            Ảnh bị ẩn vẫn nằm trong danh sách với nhãn “Đang ẩn” và có thể bật lại. Tệp ảnh đã tải
            lên được giữ trên máy chủ, không tự xoá.
          </p>
        </>
      )}

      <AdminDialog
        open={Boolean(form)}
        title={form?.mode === 'edit' ? 'Sửa ảnh thư viện' : 'Thêm ảnh vào thư viện'}
        description={
          form?.mode === 'edit'
            ? 'Đổi ảnh, chú thích hoặc thứ tự. Bỏ chọn “Đang hiển thị” để ẩn ảnh khỏi trang công khai.'
            : 'Ảnh mới sẽ hiện trên trang “Thư viện ảnh” khi đang hiển thị.'
        }
        onClose={() => setForm(null)}
      >
        {form && (
          <AdminGalleryForm
            key={form.photo?.id || 'new'}
            photo={form.photo}
            onCancel={() => setForm(null)}
            onSaved={handleSaved}
          />
        )}
      </AdminDialog>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Ẩn ảnh khỏi thư viện?"
        message="Ảnh sẽ biến mất khỏi trang Thư viện công khai nhưng vẫn được giữ trong danh sách quản trị để bật lại."
        confirmLabel="Ẩn ảnh"
        busyLabel="Đang ẩn…"
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => {
          if (!deleteBusy) {
            setDeleting(null);
            setDeleteError(null);
          }
        }}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

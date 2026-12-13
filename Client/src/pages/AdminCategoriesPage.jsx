import { useMemo, useState } from 'react';

import AdminCategoryForm from '../components/AdminCategoryForm.jsx';
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx';
import AdminDialog from '../components/AdminDialog.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import AdminStatusBadge from '../components/AdminStatusBadge.jsx';
import { PencilIcon, PlusIcon, RefreshIcon, TrashIcon } from '../components/icons.jsx';
import { useAdminCatalogue } from '../hooks/useAdminCatalogue.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Quản lý nhóm món — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Thêm, sửa, xoá nhóm món trong menu của Cà phê Nhà Gỗ.';

function categoryIdOf(item) {
  if (!item?.category) return '';
  if (typeof item.category === 'string') return item.category;
  return item.category.id || item.category._id || '';
}

/**
 * Trang quản lý nhóm món (WBS 4.7). Nhóm chỉ được xoá khi không còn món
 * đang hiển thị — server trả 409 kèm số món, trang hiện nguyên văn thông báo.
 */
export default function AdminCategoriesPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const catalogue = useAdminCatalogue();
  const { categories, items } = catalogue;

  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [toggleBusyId, setToggleBusyId] = useState('');
  const [notice, setNotice] = useState(null);

  /** Đếm món theo nhóm; số đang hiển thị quyết định nhóm có xoá được hay không. */
  const stats = useMemo(() => {
    const map = new Map();

    for (const item of items) {
      const id = categoryIdOf(item);
      if (!map.has(id)) map.set(id, { active: 0, hidden: 0 });
      const entry = map.get(id);
      if (item.isActive === false) entry.hidden += 1;
      else entry.active += 1;
    }

    return map;
  }, [items]);

  const counts = useMemo(() => {
    const active = categories.filter((category) => category.isActive !== false).length;
    return { total: categories.length, active, hidden: categories.length - active };
  }, [categories]);

  function openCreate() {
    setNotice(null);
    setForm({ mode: 'create', category: null });
  }

  function openEdit(category) {
    setNotice(null);
    setForm({ mode: 'edit', category });
  }

  function handleSaved(saved, isEdit) {
    catalogue.mergeCategory(saved);
    setForm(null);
    setNotice({
      title: isEdit ? 'Đã cập nhật nhóm món' : 'Đã thêm nhóm món',
      message: `«${saved.name}» đã được lưu.`,
    });
  }

  function askDelete(category) {
    setNotice(null);
    setDeleteError(null);
    setDeleting(category);
  }

  async function confirmDelete() {
    if (!deleting) return;

    setDeleteBusy(true);
    setDeleteError(null);

    try {
      await api.deleteCategory(deleting.id);
      catalogue.hideCategory(deleting.id);
      setNotice({
        title: 'Đã xoá nhóm món',
        message: `«${deleting.name}» đã được ẩn khỏi website. Dữ liệu và các món đã ẩn vẫn được giữ.`,
      });
      setDeleting(null);
    } catch (error) {
      setDeleteError({ message: error.message, requestId: error.requestId });
    } finally {
      setDeleteBusy(false);
    }
  }

  async function restoreCategory(category) {
    setNotice(null);
    setToggleBusyId(category.id);

    try {
      const saved = await api.updateCategory(category.id, { isActive: true });
      catalogue.mergeCategory(saved);
      setNotice({ title: 'Đã hiện lại nhóm món', message: `«${saved.name}» đã trở lại menu.` });
    } catch (error) {
      setNotice({
        tone: 'error',
        title: 'Chưa hiện lại được nhóm',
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
          <h1 className="mt-1 text-3xl leading-tight">Quản lý nhóm món</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Nhóm giúp menu chia mục Cà phê, Trà, Bánh… Chỉ xoá được nhóm không còn món đang hiển
            thị.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={catalogue.reload}
            disabled={catalogue.refreshing}
            className={secondaryButtonClass()}
          >
            <RefreshIcon className={`h-4 w-4 ${catalogue.refreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button type="button" onClick={openCreate} className={primaryButtonClass()}>
            <PlusIcon className="h-5 w-5" />
            Thêm nhóm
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

      {catalogue.status === 'loading' && (
        <div aria-busy="true" className="mt-8 space-y-2">
          <p role="status" className="sr-only">
            Đang tải danh sách nhóm món…
          </p>
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-24 animate-pulse rounded-lg border border-line bg-surface"
            />
          ))}
        </div>
      )}

      {catalogue.status === 'error' && (
        <div
          role="alert"
          className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được danh sách nhóm món.</p>
          <p className="mt-1">{catalogue.message}</p>
          {catalogue.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {catalogue.requestId}</p>}
          <button
            type="button"
            onClick={catalogue.reload}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-danger/30 bg-surface px-4 font-semibold text-danger"
          >
            Thử lại
          </button>
        </div>
      )}

      {catalogue.status === 'ready' && (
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

          {categories.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">Chưa có nhóm món nào.</p>
              <p className="mt-1">Bấm “Thêm nhóm” để tạo nhóm đầu tiên trước khi thêm món.</p>
            </div>
          ) : (
            <ul className="mt-6 space-y-2">
              {categories.map((category) => {
                const hidden = category.isActive === false;
                const entry = stats.get(category.id) || { active: 0, hidden: 0 };
                const toggling = toggleBusyId === category.id;
                const blocked = entry.active > 0;

                return (
                  <li key={category.id} className="rounded-lg border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-heading text-base font-semibold leading-snug">
                            {category.name}
                          </h2>
                          <AdminStatusBadge active={!hidden} />
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          slug{' '}
                          <code className="rounded-sm bg-neutral-100 px-1">{category.slug}</code> ·
                          thứ tự {category.order ?? 0}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {entry.active > 0 || entry.hidden > 0
                            ? `${entry.active} món đang hiện · ${entry.hidden} món đang ẩn`
                            : 'Chưa có món nào trong nhóm'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className={secondaryButtonClass()}
                      >
                        <PencilIcon className="h-4 w-4" />
                        Sửa
                      </button>

                      {hidden ? (
                        <button
                          type="button"
                          onClick={() => restoreCategory(category)}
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
                          onClick={() => askDelete(category)}
                          disabled={blocked}
                          title={
                            blocked
                              ? `Còn ${entry.active} món đang hiển thị — hãy ẩn hoặc chuyển các món trước.`
                              : undefined
                          }
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-danger/30 bg-surface px-4 text-sm font-semibold text-danger hover:bg-danger-bg disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-surface"
                        >
                          <TrashIcon className="h-4 w-4" />
                          Xoá
                        </button>
                      )}
                    </div>

                    {blocked && !hidden && (
                      <p className="mt-2 text-right text-xs text-muted">
                        Còn {entry.active} món đang hiển thị nên chưa xoá được nhóm này.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-6 text-xs text-muted">
            Nhóm bị xoá vẫn nằm trong danh sách với nhãn “Đang ẩn”. Muốn xoá hẳn nội dung, hãy ẩn
            hoặc chuyển toàn bộ món sang nhóm khác trước.
          </p>
        </>
      )}

      <AdminDialog
        open={Boolean(form)}
        title={form?.mode === 'edit' ? 'Sửa nhóm món' : 'Thêm nhóm món'}
        description={
          form?.mode === 'edit'
            ? 'Đổi tên hoặc thứ tự nhóm. Slug giữ nguyên để link lọc cũ vẫn đúng.'
            : 'Nhóm mới sẽ xuất hiện trong menu khi có ít nhất một món đang hiển thị.'
        }
        onClose={() => setForm(null)}
      >
        {form && (
          <AdminCategoryForm
            key={form.category?.id || 'new'}
            category={form.category}
            onCancel={() => setForm(null)}
            onSaved={handleSaved}
          />
        )}
      </AdminDialog>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Xoá nhóm món?"
        message={
          deleting
            ? `«${deleting.name}» sẽ bị ẩn khỏi website. Nhóm chỉ xoá được khi không còn món đang hiển thị.`
            : ''
        }
        confirmLabel="Xoá nhóm"
        busyLabel="Đang xoá…"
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

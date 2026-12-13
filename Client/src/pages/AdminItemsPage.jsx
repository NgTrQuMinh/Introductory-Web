import { useMemo, useState } from 'react';

import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx';
import AdminDialog from '../components/AdminDialog.jsx';
import AdminItemForm from '../components/AdminItemForm.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import AdminStatusBadge from '../components/AdminStatusBadge.jsx';
import {
  CoffeeBeanIcon,
  PencilIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
} from '../components/icons.jsx';
import { useAdminCatalogue } from '../hooks/useAdminCatalogue.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import { controlClass, primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Quản lý món — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Thêm, sửa, xoá món trong menu của Cà phê Nhà Gỗ.';

/** Tìm không phân biệt hoa thường và dấu tiếng Việt (gõ "ca phe" vẫn ra "Cà phê"). */
function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim();
}

function categoryIdOf(item) {
  if (!item?.category) return '';
  if (typeof item.category === 'string') return item.category;
  return item.category.id || item.category._id || '';
}

function Thumbnail({ item }) {
  const [failed, setFailed] = useState(false);

  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt=""
        width="64"
        height="64"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-14 w-14 shrink-0 rounded-md object-cover sm:h-16 sm:w-16"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-line bg-neutral-100 text-neutral-400 sm:h-16 sm:w-16"
    >
      <CoffeeBeanIcon className="h-6 w-6" />
    </div>
  );
}

/**
 * Trang quản lý món (WBS 4.7): danh sách gồm cả món đã ẩn, tìm kiếm/lọc tại chỗ,
 * thêm/sửa trong hộp thoại, xoá = ẩn mềm (`DELETE /items/:id`) và hiện lại bằng `PUT`.
 */
export default function AdminItemsPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const catalogue = useAdminCatalogue();
  const { items, categories } = catalogue;

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [toggleBusyId, setToggleBusyId] = useState('');
  const [notice, setNotice] = useState(null);

  const counts = useMemo(() => {
    const active = items.filter((item) => item.isActive !== false).length;
    return { total: items.length, active, hidden: items.length - active };
  }, [items]);

  const visibleItems = useMemo(() => {
    const term = normalize(query);

    return items.filter((item) => {
      if (categoryFilter !== 'all' && categoryIdOf(item) !== categoryFilter) return false;
      if (statusFilter === 'active' && item.isActive === false) return false;
      if (statusFilter === 'hidden' && item.isActive !== false) return false;
      if (!term) return true;

      const haystack = normalize(
        [item.name, item.description, item.category?.name].filter(Boolean).join(' '),
      );
      return haystack.includes(term);
    });
  }, [items, query, categoryFilter, statusFilter]);

  function openCreate() {
    setNotice(null);
    setForm({ mode: 'create', item: null });
  }

  function openEdit(item) {
    setNotice(null);
    setForm({ mode: 'edit', item });
  }

  function closeForm() {
    setForm(null);
  }

  function handleSaved(saved, isEdit) {
    catalogue.mergeItem(saved);
    setForm(null);
    setNotice({
      title: isEdit ? 'Đã cập nhật món' : 'Đã thêm món',
      message: `«${saved.name}» đã được lưu vào menu.`,
    });
  }

  function askDelete(item) {
    setNotice(null);
    setDeleteError(null);
    setDeleting(item);
  }

  async function confirmDelete() {
    if (!deleting) return;

    setDeleteBusy(true);
    setDeleteError(null);

    try {
      await api.deleteItem(deleting.id);
      catalogue.hideItem(deleting.id);
      setNotice({
        title: 'Đã xoá món khỏi menu',
        message: `«${deleting.name}» đã được ẩn khỏi website. Dữ liệu vẫn được giữ để khôi phục khi cần.`,
      });
      setDeleting(null);
    } catch (error) {
      setDeleteError({ message: error.message, requestId: error.requestId });
    } finally {
      setDeleteBusy(false);
    }
  }

  async function restoreItem(item) {
    setNotice(null);
    setToggleBusyId(item.id);

    try {
      const saved = await api.updateItem(item.id, { isActive: true });
      catalogue.mergeItem(saved);
      setNotice({
        title: 'Đã hiện lại món',
        message: `«${saved.name}» đã trở lại menu công khai.`,
      });
    } catch (error) {
      setNotice({
        tone: 'error',
        title: 'Chưa hiện lại được món',
        message: error.message,
        requestId: error.requestId,
      });
    } finally {
      setToggleBusyId('');
    }
  }

  function resetFilters() {
    setQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
  }

  const hasFilters = query.trim() !== '' || categoryFilter !== 'all' || statusFilter !== 'all';

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Quản trị
          </p>
          <h1 className="mt-1 text-3xl leading-tight">Quản lý món</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Thêm, sửa, xoá món trong menu. Món bị xoá chỉ bị ẩn khỏi website, dữ liệu vẫn giữ để
            hiện lại khi cần.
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
            Thêm món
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
            Đang tải danh sách món…
          </p>
          {Array.from({ length: 4 }, (_, index) => (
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
          <p className="font-semibold">Chưa tải được danh sách món.</p>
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

          <div className="mt-6 rounded-lg border border-line bg-surface p-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <label htmlFor="item-search" className="block text-xs font-semibold text-muted">
                  Tìm món
                </label>
                <div className="relative mt-1">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="item-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tên, mô tả, nhóm…"
                    className={`${controlClass(false)} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-category-filter"
                  className="block text-xs font-semibold text-muted"
                >
                  Nhóm món
                </label>
                <select
                  id="item-category-filter"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className={`mt-1 ${controlClass(false)}`}
                >
                  <option value="all">Tất cả nhóm</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-status-filter"
                  className="block text-xs font-semibold text-muted"
                >
                  Trạng thái
                </label>
                <select
                  id="item-status-filter"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={`mt-1 ${controlClass(false)}`}
                >
                  <option value="all">Tất cả</option>
                  <option value="active">Đang hiện</option>
                  <option value="hidden">Đang ẩn</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <p aria-live="polite">
                {visibleItems.length} / {items.length} món
                {catalogue.total > items.length
                  ? ` · còn ${catalogue.total - items.length} món ngoài 100 món đầu`
                  : ''}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-sm text-sm font-semibold text-brand-700 underline underline-offset-2"
                >
                  Xoá bộ lọc
                </button>
              )}
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">Chưa có món nào.</p>
              <p className="mt-1">
                Bấm “Thêm món” để tạo món đầu tiên, hoặc chạy{' '}
                <code className="rounded-sm bg-neutral-100 px-1">npm run seed:demo</code>.
              </p>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              Không tìm thấy món phù hợp bộ lọc hiện tại.
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {visibleItems.map((item) => {
                const hidden = item.isActive === false;
                const toggling = toggleBusyId === item.id;

                return (
                  <li key={item.id} className="rounded-lg border border-line bg-surface p-3 sm:p-4">
                    <div className="flex gap-3 sm:gap-4">
                      <Thumbnail item={item} />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-heading text-base font-semibold leading-snug">
                            {item.name}
                          </h2>
                          <AdminStatusBadge active={!hidden} />
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          {item.category?.name || 'Chưa rõ nhóm'} · {formatPrice(item.price)}
                          {item.unit ? ` · ${item.unit}` : ''} · thứ tự {item.order ?? 0}
                        </p>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-sm text-muted">{item.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className={secondaryButtonClass()}
                      >
                        <PencilIcon className="h-4 w-4" />
                        Sửa
                      </button>

                      {hidden ? (
                        <button
                          type="button"
                          onClick={() => restoreItem(item)}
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
                          onClick={() => askDelete(item)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-danger/30 bg-surface px-4 text-sm font-semibold text-danger hover:bg-danger-bg"
                        >
                          <TrashIcon className="h-4 w-4" />
                          Xoá
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {items.length > 0 && (
            <p className="mt-6 text-xs text-muted">
              Món đã xoá vẫn nằm trong danh sách này với nhãn “Đang ẩn”. Bấm “Hiện lại” để đưa món
              trở lại menu.
            </p>
          )}
        </>
      )}

      <AdminDialog
        open={Boolean(form)}
        title={form?.mode === 'edit' ? 'Sửa món' : 'Thêm món'}
        description={
          form?.mode === 'edit'
            ? 'Cập nhật thông tin món. Slug giữ nguyên để không phá link đã chia sẻ.'
            : 'Điền thông tin món mới. Giá nhập bằng đồng, chưa cần dấu chấm.'
        }
        onClose={closeForm}
      >
        {form && (
          <AdminItemForm
            key={form.item?.id || 'new'}
            item={form.item}
            categories={categories}
            onCancel={closeForm}
            onSaved={handleSaved}
          />
        )}
      </AdminDialog>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Xoá món khỏi menu?"
        message={
          deleting
            ? `«${deleting.name}» sẽ bị ẩn khỏi website ngay lập tức. Dữ liệu vẫn được giữ; bạn có thể bấm “Hiện lại” sau.`
            : ''
        }
        confirmLabel="Xoá món"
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

import { useCallback, useEffect, useState } from 'react';

import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx';
import AdminDialog from '../components/AdminDialog.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import Spinner from '../components/Spinner.jsx';
import {
  CheckIcon,
  EyeIcon,
  MailIcon,
  PhoneIcon,
  RefreshIcon,
  TrashIcon,
} from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { formatDateTime } from '../utils/format.js';
import { controlClass, primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Tin nhắn liên hệ — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Đọc, đánh dấu đã đọc và xoá tin nhắn khách gửi từ trang Liên hệ.';

const PAGE_SIZE = 10;
const INITIAL = {
  status: 'loading',
  items: [],
  total: 0,
  unread: 0,
  page: 1,
  totalPages: 1,
  message: '',
  requestId: '',
};

const FILTERS = [
  { value: 'all', label: 'Tất cả tin nhắn' },
  { value: 'false', label: 'Chưa đọc' },
  { value: 'true', label: 'Đã đọc' },
];

function excerpt(text, max = 200) {
  const value = String(text ?? '');
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function phoneHref(phone) {
  return `tel:${String(phone ?? '').replace(/[^\d+]/g, '')}`;
}

/**
 * Trang quản lý tin nhắn liên hệ (F06.4, WBS 4.8, `/admin/tin-nhan`).
 * - Danh sách từ `GET /api/messages` (lọc `isRead`, phân trang phía server).
 * - Xem chi tiết qua `GET /api/messages/:id`; đánh dấu đã đọc qua
 *   `PATCH /api/messages/:id/read`; xoá hẳn qua `DELETE /api/messages/:id`.
 * - Xoá cần hộp xác nhận vì dữ liệu bị xoá khỏi cơ sở dữ liệu, không khôi phục được.
 */
export default function AdminMessagesPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [detail, setDetail] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const params = { page, limit: PAGE_SIZE };
    if (filter !== 'all') params.isRead = filter;

    api
      .listMessages(params)
      .then((data) => {
        if (cancelled) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setState({
          status: 'ready',
          items,
          total: Number(data?.total) || 0,
          unread: Number(data?.unread) || 0,
          page: Number(data?.page) || page,
          totalPages: Math.max(1, Number(data?.totalPages) || 1),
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
  }, [filter, page, attempt]);

  const reload = useCallback(() => {
    setRefreshing(true);
    setState((previous) =>
      previous.status === 'ready' ? previous : { ...previous, status: 'loading' },
    );
    setAttempt((value) => value + 1);
  }, []);

  function changeFilter(nextFilter) {
    setNotice(null);
    setFilter(nextFilter);
    setPage(1);
    setRefreshing(true);
    if (page === 1) setAttempt((value) => value + 1);
  }

  function changePage(nextPage) {
    setNotice(null);
    setRefreshing(true);
    setPage(nextPage);
  }

  async function openDetail(message) {
    setNotice(null);
    setDetail({ status: 'loading', item: null, message: '', requestId: '' });
    try {
      const item = await api.getMessage(message.id);
      setDetail({ status: 'ready', item, message: '', requestId: '' });
    } catch (error) {
      setDetail({
        status: 'error',
        item: null,
        message: error.message,
        requestId: error.requestId,
      });
    }
  }

  function mergeItem(saved) {
    setState((previous) => {
      const items = previous.items.map((item) =>
        item.id === saved.id ? { ...item, ...saved } : item,
      );
      const wasUnread = previous.items.some((item) => item.id === saved.id && !item.isRead);
      let nextItems = items;
      let total = previous.total;
      let totalPages = previous.totalPages;
      let nextPage = previous.page;
      let unread = previous.unread;

      if (filter === 'false' && saved.isRead) {
        nextItems = items.filter((item) => item.id !== saved.id);
        total = Math.max(0, previous.total - 1);
        totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        if (nextItems.length === 0 && previous.page > 1) nextPage = previous.page - 1;
      } else if (filter === 'true' && !saved.isRead) {
        nextItems = items.filter((item) => item.id !== saved.id);
        total = Math.max(0, previous.total - 1);
        totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        if (nextItems.length === 0 && previous.page > 1) nextPage = previous.page - 1;
      }

      if (wasUnread && saved.isRead) unread = Math.max(0, previous.unread - 1);
      else if (!wasUnread && !saved.isRead) unread = previous.unread + 1;

      return { ...previous, items: nextItems, total, totalPages, page: nextPage, unread };
    });
  }

  async function markRead(message) {
    setNotice(null);
    setBusyId(message.id);
    try {
      const saved = await api.markMessageRead(message.id);
      mergeItem(saved);
      if (detail?.item?.id === message.id) {
        setDetail((previous) => ({ ...previous, item: saved }));
      }
      setNotice({
        title: 'Đã đánh dấu đã đọc',
        message: `Tin nhắn của ${message.name} không còn trong mục chưa đọc.`,
      });
    } catch (error) {
      setNotice({
        tone: 'error',
        title: 'Chưa đánh dấu được đã đọc',
        message: error.message,
        requestId: error.requestId,
      });
    } finally {
      setBusyId('');
    }
  }

  function askDelete(message) {
    setNotice(null);
    setDeleteError(null);
    setDeleting(message);
  }

  async function confirmDelete() {
    if (!deleting) return;

    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await api.deleteMessage(deleting.id);
      setDeleting(null);
      if (detail?.item?.id === deleting.id) setDetail(null);
      setNotice({
        title: 'Đã xoá tin nhắn',
        message: `Tin nhắn của ${deleting.name} đã được xoá khỏi cơ sở dữ liệu.`,
      });
      if (state.items.length === 1 && state.page > 1) {
        setPage((value) => value - 1);
      } else {
        reload();
      }
    } catch (error) {
      setDeleteError({ message: error.message, requestId: error.requestId });
    } finally {
      setDeleteBusy(false);
    }
  }

  const detailItem = detail?.item;
  const detailUnread = detailItem && !detailItem.isRead;
  const detailBusy = detailItem && busyId === detailItem.id;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Quản trị
          </p>
          <h1 className="mt-1 text-3xl leading-tight">Tin nhắn liên hệ</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Tin nhắn khách gửi qua trang “Liên hệ”. Đánh dấu đã đọc để theo dõi việc phản hồi; xoá
            sẽ xoá hẳn khỏi cơ sở dữ liệu và không khôi phục được.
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
        <div aria-busy="true" className="mt-8 space-y-2">
          <p role="status" className="sr-only">
            Đang tải tin nhắn…
          </p>
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-28 animate-pulse rounded-lg border border-line bg-surface"
            />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được danh sách tin nhắn.</p>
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
          <dl className="mt-6 grid grid-cols-3 gap-2 sm:max-w-lg">
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Tổng theo lọc</dt>
              <dd className="text-xl font-semibold tabular-nums">{state.total}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Chưa đọc</dt>
              <dd className="text-xl font-semibold tabular-nums text-warning">{state.unread}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Trang</dt>
              <dd className="text-xl font-semibold tabular-nums">
                {state.page}/{state.totalPages}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor="messages-filter" className="block text-sm font-semibold">
                Lọc theo trạng thái đọc
              </label>
              <select
                id="messages-filter"
                value={filter}
                onChange={(event) => changeFilter(event.target.value)}
                className={`mt-1.5 ${controlClass(false)}`}
              >
                {FILTERS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-sm text-muted sm:text-right">
              {state.items.length > 0
                ? `Hiện ${state.items.length} tin trên trang này.`
                : 'Không có tin nào khớp bộ lọc.'}
            </p>
          </div>

          {state.items.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">
                {filter === 'all'
                  ? 'Chưa có tin nhắn liên hệ nào.'
                  : filter === 'false'
                    ? 'Không còn tin nhắn chưa đọc.'
                    : 'Chưa có tin nhắn đã đọc.'}
              </p>
              <p className="mt-1">
                {filter === 'all'
                  ? 'Tin khách gửi qua trang “Liên hệ” sẽ hiện ở đây sau khi gửi thành công.'
                  : 'Đổi bộ lọc để xem các tin khác.'}
              </p>
            </div>
          ) : (
            <>
              <ul className="mt-4 space-y-3">
                {state.items.map((message) => {
                  const unread = !message.isRead;
                  const busy = busyId === message.id;

                  return (
                    <li
                      key={message.id}
                      className={`rounded-lg border p-4 ${
                        unread ? 'border-brand-300 bg-brand-50/40' : 'border-line bg-surface'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-heading text-base font-semibold leading-snug">
                              {message.name}
                            </h2>
                            <span
                              className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${
                                unread ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success'
                              }`}
                            >
                              {unread ? 'Chưa đọc' : 'Đã đọc'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            Gửi lúc {formatDateTime(message.createdAt)}
                          </p>
                        </div>
                        <p className="flex flex-wrap items-center gap-3 text-sm">
                          <a
                            href={phoneHref(message.phone)}
                            className="inline-flex min-h-11 items-center font-semibold text-brand-700"
                          >
                            {message.phone}
                          </a>
                          {message.email && (
                            <a
                              href={`mailto:${message.email}`}
                              className="inline-flex min-h-11 items-center break-all text-brand-700"
                            >
                              {message.email}
                            </a>
                          )}
                        </p>
                      </div>

                      <p className="mt-3 whitespace-pre-line break-words text-sm text-ink">
                        {excerpt(message.content)}
                      </p>

                      <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                        <button
                          type="button"
                          onClick={() => openDetail(message)}
                          className={secondaryButtonClass()}
                        >
                          <EyeIcon className="h-4 w-4" />
                          Xem chi tiết
                        </button>
                        {unread && (
                          <button
                            type="button"
                            onClick={() => markRead(message)}
                            disabled={busy}
                            className={secondaryButtonClass()}
                          >
                            {busy ? <Spinner /> : <CheckIcon className="h-4 w-4" />}
                            Đánh dấu đã đọc
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => askDelete(message)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-danger/30 bg-surface px-4 text-sm font-semibold text-danger hover:bg-danger-bg"
                        >
                          <TrashIcon className="h-4 w-4" />
                          Xoá
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {state.totalPages > 1 && (
                <nav
                  aria-label="Phân trang tin nhắn"
                  className="mt-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => changePage(state.page - 1)}
                    disabled={state.page <= 1 || refreshing}
                    className={secondaryButtonClass(
                      'disabled:cursor-not-allowed disabled:opacity-60',
                    )}
                  >
                    Trang trước
                  </button>
                  <p className="text-sm text-muted">
                    Trang {state.page} / {state.totalPages}
                  </p>
                  <button
                    type="button"
                    onClick={() => changePage(state.page + 1)}
                    disabled={state.page >= state.totalPages || refreshing}
                    className={secondaryButtonClass(
                      'disabled:cursor-not-allowed disabled:opacity-60',
                    )}
                  >
                    Trang sau
                  </button>
                </nav>
              )}
            </>
          )}

          <p className="mt-6 text-xs text-muted">
            Tin nhắn chưa đọc được đánh dấu nền và nhãn “Chưa đọc”. Xoá tin nhắn là xoá vĩnh viễn
            khỏi cơ sở dữ liệu nên cần xác nhận.
          </p>
        </>
      )}

      <AdminDialog
        open={Boolean(detail)}
        title="Chi tiết tin nhắn"
        description={
          detailItem
            ? `Gửi lúc ${formatDateTime(detailItem.createdAt)}`
            : 'Đang tải nội dung tin nhắn.'
        }
        onClose={() => setDetail(null)}
      >
        {detail?.status === 'loading' && (
          <p role="status" className="inline-flex items-center gap-2 text-sm text-muted">
            <Spinner />
            Đang tải chi tiết tin nhắn…
          </p>
        )}

        {detail?.status === 'error' && (
          <div
            role="alert"
            className="rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
          >
            <p className="font-semibold">{detail.message}</p>
            {detail.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {detail.requestId}</p>}
          </div>
        )}

        {detail?.status === 'ready' && detailItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-lg font-semibold">{detailItem.name}</h3>
              <span
                className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${
                  detailUnread ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success'
                }`}
              >
                {detailUnread ? 'Chưa đọc' : 'Đã đọc'}
              </span>
            </div>

            <dl className="grid gap-2 rounded-md border border-line bg-canvas p-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Điện thoại</dt>
                <dd className="mt-0.5">
                  <a
                    href={phoneHref(detailItem.phone)}
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    {detailItem.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Email</dt>
                <dd className="mt-0.5 break-all">
                  {detailItem.email ? (
                    <a
                      href={`mailto:${detailItem.email}`}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700"
                    >
                      <MailIcon className="h-4 w-4" />
                      {detailItem.email}
                    </a>
                  ) : (
                    <span className="text-muted">Không cung cấp</span>
                  )}
                </dd>
              </div>
            </dl>

            <div>
              <h4 className="text-sm font-semibold text-ink">Nội dung</h4>
              <p className="mt-1.5 whitespace-pre-line break-words rounded-md border border-line bg-surface p-3 text-sm leading-relaxed text-ink">
                {detailItem.content}
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setDetail(null)}
                className={secondaryButtonClass()}
              >
                Đóng
              </button>
              {detailUnread && (
                <button
                  type="button"
                  onClick={() => markRead(detailItem)}
                  disabled={detailBusy}
                  className={primaryButtonClass()}
                >
                  {detailBusy ? (
                    <>
                      <Spinner />
                      Đang lưu…
                    </>
                  ) : (
                    'Đánh dấu đã đọc'
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </AdminDialog>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Xoá tin nhắn?"
        message={
          deleting
            ? `Tin nhắn của ${deleting.name} gửi lúc ${formatDateTime(deleting.createdAt)} sẽ bị xoá vĩnh viễn khỏi cơ sở dữ liệu.`
            : ''
        }
        confirmLabel="Xoá vĩnh viễn"
        cancelLabel="Giữ lại"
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

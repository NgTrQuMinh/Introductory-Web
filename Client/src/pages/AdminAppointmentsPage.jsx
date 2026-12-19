import { useCallback, useEffect, useMemo, useState } from 'react';

import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx';
import AdminNotice from '../components/AdminNotice.jsx';
import AppointmentStatusBadge from '../components/AppointmentStatusBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import { RefreshIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { api } from '../services/api.js';
import { APPOINTMENT_STATUS_ORDER, appointmentStatusLabel } from '../utils/appointmentStatus.js';
import { formatDate, formatDateTime } from '../utils/format.js';
import { controlClass, secondaryButtonClass } from '../utils/ui.js';

const TITLE = 'Lịch hẹn — Cà phê Nhà Gỗ';
const DESCRIPTION = 'Theo dõi và cập nhật trạng thái lịch hẹn khách gửi cho Cà phê Nhà Gỗ.';

const INITIAL = { status: 'loading', appointments: [], message: '', requestId: '' };

function dateKeyOf(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.slice(0, 10);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function telHref(phone) {
  return `tel:${String(phone ?? '').replace(/[^\d+]/g, '')}`;
}

/**
 * Trang quản lý lịch hẹn (WBS 5.5, `/admin/lich-hen`).
 * - Tải toàn bộ lịch hẹn (`GET /api/appointments`), lọc theo trạng thái/ngày tại chỗ.
 * - Đổi trạng thái bằng select: lưu ngay (`PATCH /api/appointments/:id/status`), riêng
 *   “Đã huỷ” hỏi xác nhận vì mở lại khung giờ cho khách khác.
 * - Khung giờ đã có người khác thì server trả 409 — hiện nguyên văn thông báo.
 */
export default function AdminAppointmentsPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, robots: 'noindex, nofollow' });

  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(INITIAL);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [busyId, setBusyId] = useState('');
  const [cancelling, setCancelling] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .listAppointments()
      .then((data) => {
        if (cancelled) return;
        const appointments = Array.isArray(data) ? data : [];
        setState({ status: 'ready', appointments, message: '', requestId: '' });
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

  const counts = useMemo(() => {
    const result = { total: state.appointments.length };
    for (const status of APPOINTMENT_STATUS_ORDER) result[status] = 0;
    for (const appointment of state.appointments) {
      if (appointment.status in result) result[appointment.status] += 1;
    }
    return result;
  }, [state.appointments]);

  const filtered = useMemo(
    () =>
      state.appointments.filter((appointment) => {
        if (statusFilter !== 'all' && appointment.status !== statusFilter) return false;
        if (dateFilter && dateKeyOf(appointment.date) !== dateFilter) return false;
        return true;
      }),
    [state.appointments, statusFilter, dateFilter],
  );

  const hasFilter = statusFilter !== 'all' || dateFilter !== '';

  function clearFilters() {
    setStatusFilter('all');
    setDateFilter('');
  }

  function mergeAppointment(saved, fallbackId) {
    const savedId = saved.id ?? fallbackId;
    setState((previous) => ({
      ...previous,
      appointments: previous.appointments.map((item) =>
        item.id === savedId ? { ...item, ...saved } : item,
      ),
    }));
  }

  async function changeStatus(appointment, nextStatus) {
    setNotice(null);
    setBusyId(appointment.id);

    try {
      const saved = await api.updateAppointmentStatus(appointment.id, nextStatus);
      mergeAppointment(saved, appointment.id);
      setNotice({
        title: 'Đã cập nhật trạng thái lịch hẹn',
        message: `${appointment.name} · ${formatDate(appointment.date)} lúc ${appointment.time}: ${appointmentStatusLabel(saved.status ?? nextStatus)}.`,
      });
    } catch (error) {
      setNotice({
        tone: 'error',
        title: 'Chưa đổi được trạng thái lịch hẹn',
        message: error.message,
        requestId: error.requestId,
      });
    } finally {
      setBusyId('');
    }
  }

  function handleStatusSelect(appointment, nextStatus) {
    if (nextStatus === appointment.status) return;

    if (nextStatus === 'cancelled') {
      setNotice(null);
      setCancelError(null);
      setCancelling(appointment);
      return;
    }

    changeStatus(appointment, nextStatus);
  }

  async function confirmCancel() {
    if (!cancelling) return;

    setCancelBusy(true);
    setCancelError(null);

    try {
      const saved = await api.updateAppointmentStatus(cancelling.id, 'cancelled');
      mergeAppointment(saved, cancelling.id);
      setNotice({
        title: 'Đã huỷ lịch hẹn',
        message: `${cancelling.name} · ${formatDate(cancelling.date)} lúc ${cancelling.time} đã chuyển sang “Đã huỷ”; khung giờ được mở lại cho khách khác.`,
      });
      setCancelling(null);
    } catch (error) {
      setCancelError({ message: error.message, requestId: error.requestId });
    } finally {
      setCancelBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Quản trị
          </p>
          <h1 className="mt-1 text-3xl leading-tight">Lịch hẹn</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Lịch khách gửi qua trang “Đặt lịch hẹn”. Đổi trạng thái để lưu ngay — riêng huỷ lịch cần
            xác nhận vì khung giờ sẽ được mở lại cho khách khác.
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
            Đang tải danh sách lịch hẹn…
          </p>
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-32 animate-pulse rounded-lg border border-line bg-surface"
            />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="mt-8 max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được danh sách lịch hẹn.</p>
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
          <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Tổng</dt>
              <dd className="text-xl font-semibold tabular-nums">{counts.total}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Chờ xác nhận</dt>
              <dd className="text-xl font-semibold tabular-nums text-warning">{counts.pending}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Đã xác nhận</dt>
              <dd className="text-xl font-semibold tabular-nums text-success">
                {counts.confirmed}
              </dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Hoàn tất</dt>
              <dd className="text-xl font-semibold tabular-nums text-info">{counts.done}</dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Đã huỷ</dt>
              <dd className="text-xl font-semibold tabular-nums text-muted">{counts.cancelled}</dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label htmlFor="filter-status" className="block text-sm font-semibold">
                Lọc theo trạng thái
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={`mt-1.5 ${controlClass(false)}`}
              >
                <option value="all">Tất cả trạng thái</option>
                {APPOINTMENT_STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {appointmentStatusLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-date" className="block text-sm font-semibold">
                Lọc theo ngày hẹn
              </label>
              <input
                id="filter-date"
                type="date"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                className={`mt-1.5 ${controlClass(false)}`}
              />
            </div>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilter}
              className={secondaryButtonClass('disabled:cursor-not-allowed disabled:opacity-60')}
            >
              Xoá lọc
            </button>
          </div>

          {state.appointments.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">Chưa có lịch hẹn nào.</p>
              <p className="mt-1">
                Lịch khách gửi qua trang “Đặt lịch hẹn” sẽ hiện ở đây sau khi gửi thành công.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              <p className="font-semibold text-ink">Không có lịch hẹn phù hợp bộ lọc.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
              >
                Xoá lọc
              </button>
            </div>
          ) : (
            <>
              <p aria-live="polite" className="mt-4 text-sm text-muted">
                Hiện {filtered.length}/{state.appointments.length} lịch hẹn
              </p>

              <ul className="mt-2 space-y-3">
                {filtered.map((appointment) => {
                  const busy = busyId === appointment.id;
                  const note = appointment.note?.trim();

                  return (
                    <li
                      key={appointment.id}
                      className="rounded-lg border border-line bg-surface p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-heading text-base font-semibold leading-snug">
                              {appointment.name}
                            </h2>
                            <AppointmentStatusBadge status={appointment.status} />
                          </div>
                          <p className="mt-1 text-sm font-semibold text-brand-700">
                            {formatDate(appointment.date)} · {appointment.time}
                          </p>
                        </div>
                        <a
                          href={telHref(appointment.phone)}
                          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700"
                        >
                          {appointment.phone}
                        </a>
                      </div>

                      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="inline text-muted">Dịch vụ: </dt>
                          <dd className="inline text-ink">{appointment.service}</dd>
                        </div>
                        <div>
                          <dt className="inline text-muted">Gửi lúc: </dt>
                          <dd className="inline text-ink">
                            {formatDateTime(appointment.createdAt)}
                          </dd>
                        </div>
                        {note && (
                          <div className="sm:col-span-2">
                            <dt className="inline text-muted">Ghi chú: </dt>
                            <dd className="inline whitespace-pre-line text-ink">{note}</dd>
                          </div>
                        )}
                      </dl>

                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
                        <p className="text-xs text-muted">
                          {busy ? 'Đang lưu trạng thái…' : 'Chọn trạng thái để lưu ngay.'}
                        </p>
                        <div className="flex items-center gap-2">
                          {busy && <Spinner />}
                          <div>
                            <label
                              htmlFor={`status-${appointment.id}`}
                              className="block text-xs font-semibold text-muted"
                            >
                              Trạng thái
                            </label>
                            <select
                              id={`status-${appointment.id}`}
                              value={appointment.status}
                              onChange={(event) =>
                                handleStatusSelect(appointment, event.target.value)
                              }
                              disabled={busy}
                              className={`mt-1 ${controlClass(false)} min-h-11 w-auto min-w-[13rem] py-0`}
                            >
                              {APPOINTMENT_STATUS_ORDER.map((status) => (
                                <option key={status} value={status}>
                                  {appointmentStatusLabel(status)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <p className="mt-6 text-xs text-muted">
            Khung giờ đang “Chờ xác nhận” hoặc “Đã xác nhận” sẽ chặn khách khác đặt cùng giờ. Lịch
            “Đã huỷ”/“Hoàn tất” không giữ chỗ; xác nhận lại lịch đã huỷ khi trùng giờ sẽ báo lỗi.
          </p>
        </>
      )}

      <AdminConfirmDialog
        open={Boolean(cancelling)}
        title="Huỷ lịch hẹn?"
        message={
          cancelling
            ? `Lịch của ${cancelling.name} ngày ${formatDate(cancelling.date)} lúc ${cancelling.time} sẽ chuyển sang “Đã huỷ” và khung giờ được mở lại cho khách khác.`
            : ''
        }
        confirmLabel="Huỷ lịch"
        cancelLabel="Giữ lịch"
        busyLabel="Đang huỷ…"
        busy={cancelBusy}
        error={cancelError}
        onCancel={() => {
          if (!cancelBusy) {
            setCancelling(null);
            setCancelError(null);
          }
        }}
        onConfirm={confirmCancel}
      />
    </section>
  );
}

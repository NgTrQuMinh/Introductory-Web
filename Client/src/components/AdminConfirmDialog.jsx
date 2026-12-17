import AdminDialog from './AdminDialog.jsx';
import { secondaryButtonClass } from '../utils/ui.js';

/**
 * Hộp xác nhận cho thao tác xoá/ẩn trong khu quản trị.
 * `error` là lỗi thật từ API (ví dụ 409 khi nhóm còn món đang hiển thị).
 */
export default function AdminConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Xoá',
  cancelLabel = 'Huỷ',
  busyLabel = 'Đang xử lý…',
  busy = false,
  error,
  onCancel,
  onConfirm,
}) {
  return (
    <AdminDialog open={open} title={title} onClose={busy ? () => {} : onCancel}>
      <p className="text-sm leading-relaxed text-muted">{message}</p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
        >
          <p className="font-semibold">{error.message}</p>
          {error.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {error.requestId}</p>}
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className={secondaryButtonClass()}>
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
              {busyLabel}
            </>
          ) : (
            confirmLabel
          )}
        </button>
      </div>
    </AdminDialog>
  );
}

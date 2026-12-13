/**
 * Dải thông báo kết quả thao tác trong khu quản trị.
 * `tone="success"` cho thêm/sửa/ẩn thành công, `tone="error"` cho lỗi không gắn được vào ô.
 */
export default function AdminNotice({ tone = 'success', title, message, requestId, onDismiss }) {
  const success = tone === 'success';

  return (
    <div
      role={success ? 'status' : 'alert'}
      className={[
        'flex flex-wrap items-start justify-between gap-3 rounded-md border p-4 text-sm',
        success
          ? 'border-success/30 bg-success-bg text-success'
          : 'border-danger/30 bg-danger-bg text-danger',
      ].join(' ')}
    >
      <div>
        <p className="font-semibold">{title}</p>
        {message && <p className="mt-1 break-words">{message}</p>}
        {requestId && <p className="mt-1 text-xs">Mã yêu cầu: {requestId}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-sm px-2 py-0.5 text-xs font-semibold underline underline-offset-2"
        >
          Đóng
        </button>
      )}
    </div>
  );
}

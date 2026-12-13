/** Nhãn trạng thái hiển thị/ẩn dùng chung cho trang quản lý món và nhóm món. */
export default function AdminStatusBadge({
  active,
  activeLabel = 'Đang hiện',
  hiddenLabel = 'Đang ẩn',
}) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-pill border px-2 py-0.5 text-[0.6875rem] font-semibold',
        active
          ? 'border-success/30 bg-success-bg text-success'
          : 'border-line bg-neutral-100 text-muted',
      ].join(' ')}
    >
      {active ? activeLabel : hiddenLabel}
    </span>
  );
}

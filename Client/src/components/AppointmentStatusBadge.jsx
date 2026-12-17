import { APPOINTMENT_STATUS, appointmentStatusLabel } from '../utils/appointmentStatus.js';

/** Nhãn trạng thái lịch hẹn: Chờ xác nhận · Đã xác nhận · Hoàn tất · Đã huỷ. */
export default function AppointmentStatusBadge({ status }) {
  const tone = APPOINTMENT_STATUS[status]?.badgeClass ?? 'border-line bg-neutral-100 text-muted';

  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2 py-0.5 text-[0.6875rem] font-semibold ${tone}`}
    >
      {appointmentStatusLabel(status)}
    </span>
  );
}

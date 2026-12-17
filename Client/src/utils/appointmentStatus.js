/** Nhãn tiếng Việt và màu badge cho 4 trạng thái lịch hẹn (model `appointments`, 3.2). */
export const APPOINTMENT_STATUS = {
  pending: {
    label: 'Chờ xác nhận',
    badgeClass: 'border-warning/30 bg-warning-bg text-warning',
  },
  confirmed: {
    label: 'Đã xác nhận',
    badgeClass: 'border-success/30 bg-success-bg text-success',
  },
  done: {
    label: 'Hoàn tất',
    badgeClass: 'border-info/30 bg-info-bg text-info',
  },
  cancelled: {
    label: 'Đã huỷ',
    badgeClass: 'border-line bg-neutral-100 text-muted',
  },
};

export const APPOINTMENT_STATUS_ORDER = ['pending', 'confirmed', 'done', 'cancelled'];

export function appointmentStatusLabel(status) {
  return APPOINTMENT_STATUS[status]?.label ?? status;
}

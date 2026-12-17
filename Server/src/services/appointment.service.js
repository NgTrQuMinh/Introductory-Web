const { Appointment } = require('../model');
const ApiError = require('../utils/ApiError');

/** Trạng thái đang giữ chỗ: chỉ pending/confirmed mới chặn trùng giờ. */
const ACTIVE_STATUSES = ['pending', 'confirmed'];
const CONFLICT_MESSAGE = 'Khung giờ này đã có lịch hẹn. Vui lòng chọn giờ khác.';

/** Ngày dạng YYYY-MM-DD ⇒ Date lúc 00:00 UTC (không lệch múi giờ khi lưu/đọc). */
function toUtcDate(dateString) {
  return new Date(`${dateString}T00:00:00.000Z`);
}

function dateStringOf(value) {
  return new Date(value).toISOString().slice(0, 10);
}

/** Admin xem danh sách, lọc theo trạng thái/ngày; sắp theo ngày rồi giờ hẹn. */
async function list({ status, date } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (date) filter.date = toUtcDate(date);
  return Appointment.find(filter).sort({ date: 1, time: 1, createdAt: 1 });
}

async function getById(id) {
  const appointment = await Appointment.findById(id);
  if (!appointment) throw ApiError.notFound('Không tìm thấy lịch hẹn');
  return appointment;
}

async function hasConflict({ date, time, excludeId }) {
  const filter = {
    date: toUtcDate(date),
    time,
    status: { $in: ACTIVE_STATUSES },
  };
  if (excludeId) filter._id = { $ne: excludeId };
  const count = await Appointment.countDocuments(filter);
  return count > 0;
}

/**
 * Đặt lịch mới. Chặn trùng giờ: cùng ngày + cùng giờ còn lịch pending/confirmed ⇒ 409.
 * Lịch đã huỷ/hoàn tất không giữ chỗ nên khung giờ được mở lại.
 */
async function create(input) {
  if (await hasConflict({ date: input.date, time: input.time })) {
    throw ApiError.conflict(CONFLICT_MESSAGE);
  }

  return Appointment.create({
    name: input.name,
    phone: input.phone,
    service: input.service,
    date: toUtcDate(input.date),
    time: input.time,
    note: input.note || '',
    // Không nhận status từ client: model mặc định pending.
  });
}

/** Admin đổi trạng thái; mở lại pending/confirmed cũng phải kiểm tra trùng giờ. */
async function updateStatus(id, status) {
  const appointment = await getById(id);

  if (ACTIVE_STATUSES.includes(status) && appointment.status !== status) {
    const conflict = await hasConflict({
      date: dateStringOf(appointment.date),
      time: appointment.time,
      excludeId: appointment._id ?? id,
    });
    if (conflict) throw ApiError.conflict(CONFLICT_MESSAGE);
  }

  appointment.status = status;
  await appointment.save();
  return appointment;
}

module.exports = { ACTIVE_STATUSES, CONFLICT_MESSAGE, list, getById, create, updateStatus };

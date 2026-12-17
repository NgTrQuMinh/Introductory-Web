const crypto = require('node:crypto');

const service = require('../services/appointment.service');

/** Mã giả 24 ký tự hex giống ObjectId để phản hồi bot không khác gì yêu cầu thật. */
function fakeId() {
  return crypto.randomBytes(12).toString('hex');
}

/**
 * POST /api/appointments — khách gửi yêu cầu đặt lịch (WBS 5.5).
 * - Honeypot `website` có giá trị: giả lập thành công, không ghi CSDL.
 * - Trùng giờ (pending/confirmed) ⇒ service ném 409 CONFLICT.
 * - Trả `201` kèm `{ id, status, date, time }`; không trả lại SĐT/ghi chú khách.
 */
async function create(req, res) {
  const { website, ...input } = req.validated.body;

  if (website) {
    return res.status(201).json({
      success: true,
      data: { id: fakeId(), status: 'pending', date: input.date, time: input.time },
    });
  }

  const appointment = await service.create(input);

  return res.status(201).json({
    success: true,
    data: {
      id: appointment.id,
      status: appointment.status,
      date: input.date,
      time: appointment.time,
    },
  });
}

/** GET /api/appointments — admin xem danh sách (lọc ?status=&date=). */
async function list(req, res) {
  const data = await service.list(req.validated.query);
  res.json({ success: true, data });
}

/** PATCH /api/appointments/:id/status — admin đổi trạng thái. */
async function updateStatus(req, res) {
  const data = await service.updateStatus(req.validated.params.id, req.validated.body.status);
  res.json({ success: true, data });
}

module.exports = { create, list, updateStatus };

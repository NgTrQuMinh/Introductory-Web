const router = require('express').Router();

const controller = require('../controller/appointment.controller');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { appointmentLimiter } = require('../middleware/rateLimit');
const {
  appointmentCreateSchema,
  appointmentStatusUpdateSchema,
  appointmentListQuerySchema,
} = require('../validation/appointment.validation');
const { idParamsSchema } = require('../validation/common.validation');

// Công khai: khách đặt lịch; 5 lượt / 10 phút mỗi IP để chống spam (cùng mức form liên hệ).
router.post(
  '/',
  appointmentLimiter,
  validate({ body: appointmentCreateSchema }),
  controller.create,
);

// Quản trị: xem danh sách + đổi trạng thái (WBS 3.4).
router.get('/', requireAuth, validate({ query: appointmentListQuerySchema }), controller.list);
router.patch(
  '/:id/status',
  requireAuth,
  validate({ params: idParamsSchema, body: appointmentStatusUpdateSchema }),
  controller.updateStatus,
);

module.exports = router;

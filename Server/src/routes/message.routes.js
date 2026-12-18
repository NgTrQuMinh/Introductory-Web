const router = require('express').Router();

const controller = require('../controller/message.controller');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { messageListQuerySchema } = require('../validation/message.validation');
const { idParamsSchema } = require('../validation/common.validation');

// Toàn bộ API quản trị tin nhắn bắt buộc đăng nhập (F06.4, WBS 4.8).
router.get('/', requireAuth, validate({ query: messageListQuerySchema }), controller.list);
router.get('/:id', requireAuth, validate({ params: idParamsSchema }), controller.getById);
router.patch('/:id/read', requireAuth, validate({ params: idParamsSchema }), controller.markRead);
router.delete('/:id', requireAuth, validate({ params: idParamsSchema }), controller.remove);

module.exports = router;

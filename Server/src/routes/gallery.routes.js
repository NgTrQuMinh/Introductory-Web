const router = require('express').Router();

const controller = require('../controller/gallery.controller');
const validate = require('../middleware/validate');
const {
  galleryCreateSchema,
  galleryUpdateSchema,
  galleryListQuerySchema,
} = require('../validation/gallery.validation');
const { idParamsSchema } = require('../validation/common.validation');
const { requireAuth, optionalAuth, requireAdminForInactive } = require('../middleware/auth');

// Trang thư viện công khai; riêng ?includeInactive=true (màn quản trị) yêu cầu đăng nhập.
router.get(
  '/',
  validate({ query: galleryListQuerySchema }),
  optionalAuth,
  requireAdminForInactive,
  controller.list,
);

// Ghi: bắt buộc đăng nhập admin (WBS 3.4).
router.post('/', requireAuth, validate({ body: galleryCreateSchema }), controller.create);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamsSchema, body: galleryUpdateSchema }),
  controller.update,
);
router.delete('/:id', requireAuth, validate({ params: idParamsSchema }), controller.remove);

module.exports = router;

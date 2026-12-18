const router = require('express').Router();

const controller = require('../controller/settings.controller');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { settingsUpdateSchema } = require('../validation/settings.validation');

// GET công khai để web hiển thị thông tin cơ sở; PUT chỉ admin (F06.5, WBS 4.8).
router.get('/', controller.get);
router.put('/', requireAuth, validate({ body: settingsUpdateSchema }), controller.update);

module.exports = router;

const router = require('express').Router();

const controller = require('../controller/contact.controller');
const validate = require('../middleware/validate');
const { contactLimiter } = require('../middleware/rateLimit');
const { contactCreateSchema } = require('../validation/contact.validation');

// Công khai, nhưng 5 lượt / 10 phút mỗi IP (0.2 mục 6.2) để chống spam.
router.post('/', contactLimiter, validate({ body: contactCreateSchema }), controller.create);

module.exports = router;

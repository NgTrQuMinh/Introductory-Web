const router = require('express').Router();

const controller = require('../controller/upload.controller');
const { requireAuth } = require('../middleware/auth');
const { uploadSingleImage } = require('../middleware/upload');

// Upload ảnh chỉ dành cho admin (0.2 mục 8). Xác thực trước để không đọc file lạ.
router.post('/', requireAuth, uploadSingleImage, controller.create);

module.exports = router;

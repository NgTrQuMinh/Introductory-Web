const router = require('express').Router();

const controller = require('../controller/dashboard.controller');
const { requireAuth } = require('../middleware/auth');

// Tổng quan quản trị (F06.2, WBS 4.8) — chỉ admin.
router.get('/', requireAuth, controller.overview);

module.exports = router;

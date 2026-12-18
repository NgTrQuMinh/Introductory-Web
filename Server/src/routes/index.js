const router = require('express').Router();

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const itemRoutes = require('./item.routes');
const contactRoutes = require('./contact.routes');
const uploadRoutes = require('./upload.routes');
const galleryRoutes = require('./gallery.routes');
const appointmentRoutes = require('./appointment.routes');
const messageRoutes = require('./message.routes');
const dashboardRoutes = require('./dashboard.routes');
const settingsRoutes = require('./settings.routes');
const pkg = require('../../package.json');

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: pkg.description,
      version: pkg.version,
      endpoints: [
        'GET /api/health',
        'GET /api/health/ready',
        'GET /api/categories',
        'GET /api/items',
        'GET /api/items/:slug',
        'POST /api/contact',
        'POST /api/auth/login',
        'GET /api/auth/me (cần đăng nhập)',
        'PUT /api/auth/password (cần đăng nhập)',
        'GET /api/items?includeInactive=true (cần đăng nhập)',
        'POST /api/categories (cần đăng nhập)',
        'PUT /api/categories/:id (cần đăng nhập)',
        'DELETE /api/categories/:id (cần đăng nhập)',
        'POST /api/items (cần đăng nhập)',
        'PUT /api/items/:id (cần đăng nhập)',
        'DELETE /api/items/:id (cần đăng nhập)',
        'POST /api/upload (cần đăng nhập)',
        'GET /api/gallery',
        'GET /api/gallery?includeInactive=true (cần đăng nhập)',
        'POST /api/gallery (cần đăng nhập)',
        'PUT /api/gallery/:id (cần đăng nhập)',
        'DELETE /api/gallery/:id (cần đăng nhập)',
        'POST /api/appointments',
        'GET /api/appointments (cần đăng nhập)',
        'PATCH /api/appointments/:id/status (cần đăng nhập)',
        'GET /api/messages (cần đăng nhập)',
        'GET /api/messages/:id (cần đăng nhập)',
        'PATCH /api/messages/:id/read (cần đăng nhập)',
        'DELETE /api/messages/:id (cần đăng nhập)',
        'GET /api/dashboard (cần đăng nhập)',
        'GET /api/settings',
        'PUT /api/settings (cần đăng nhập)',
      ],
    },
  });
});

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/items', itemRoutes);
router.use('/contact', contactRoutes);
router.use('/upload', uploadRoutes);
router.use('/gallery', galleryRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/messages', messageRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);

module.exports = router;

const router = require('express').Router();

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const itemRoutes = require('./item.routes');
const contactRoutes = require('./contact.routes');
const uploadRoutes = require('./upload.routes');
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

module.exports = router;

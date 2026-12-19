const path = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
const compression = require('compression');

const env = require('./config/env');
const { logger } = require('./config/logger');
const routes = require('./routes');
const requestId = require('./middleware/requestId');
const requestLogger = require('./middleware/requestLogger');
const { parseQuery } = require('./middleware/querySanitizer');
const { apiLimiter } = require('./middleware/rateLimit');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { mountClientStatic } = require('./middleware/clientStatic');

const app = express();

app.disable('x-powered-by');

// Query trùng tên chỉ giữ giá trị cuối (Express 5 parse lại req.query mỗi lần đọc).
app.set('query parser', parseQuery);

// Chỉ tin header X-Forwarded-For khi server thật sự nằm sau proxy (TRUST_PROXY=1).
if (env.trustProxy) {
  app.set('trust proxy', env.trustProxy);
}

// Mã yêu cầu: trả về client + dùng khi tra log lỗi.
app.use(requestId);

// Ghi log HTTP bằng winston (thay morgan từ WBS 5.6). Tắt khi chạy test.
if (env.nodeEnv !== 'test') {
  app.use(requestLogger);
}

app.use(
  helmet({
    // Ảnh tĩnh của API được nhúng từ domain web (khác origin khi chạy dev).
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: env.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Request-Id', 'RateLimit', 'RateLimit-Policy', 'Retry-After'],
    maxAge: 86400,
    optionsSuccessStatus: 204,
  }),
);

app.use(express.json({ limit: '100kb' }));
// parameterLimit: chặn gửi hàng nghìn tham số trong một request
app.use(express.urlencoded({ extended: true, limit: '100kb', parameterLimit: 50 }));

// Chống HTTP Parameter Pollution cho body urlencoded (query xử lý ở `query parser` phía trên)
app.use(hpp());

// Nén gzip/deflate/br cho JSON API và file tĩnh (WBS 6.4); bỏ qua ảnh và phản hồi dưới 1KB.
app.use(compression());

// File tĩnh (ảnh upload, favicon, robots.txt...)
// Ảnh upload nằm ngoài repo (Server/public/uploads) và được phục vụ tại /uploads.
app.use(
  '/uploads',
  express.static(env.upload.dir, {
    index: false,
    maxAge: env.nodeEnv === 'production' ? '7d' : 0,
  }),
);
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', apiLimiter, routes);

// Production (WBS 7.2): Express phục vụ bản build React (Client/dist) + SPA fallback.
// Ở dev/test giữ nguyên: Vite (5173) phục vụ giao diện và proxy /api, /uploads sang Express.
if (env.nodeEnv === 'production') {
  mountClientStatic(app, { distDir: env.clientDistDir, logger });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;

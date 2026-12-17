const { logger } = require('../config/logger');

/**
 * Ghi log mỗi request khi response gửi xong (mức `http`):
 * requestId, method, url, status, durationMs. Không ghi body/header để tránh lộ mật khẩu/token.
 * `app.js` chỉ gắn middleware này khi không phải môi trường test.
 */
module.exports = function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;

    logger.http('Yêu cầu HTTP', {
      module: 'http',
      requestId: req.id || '-',
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 10) / 10,
    });
  });

  next();
};

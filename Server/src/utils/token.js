const jwt = require('jsonwebtoken');

const env = require('../config/env');
const { logger } = require('../config/logger');

const ISSUER = 'nhago-api';
// Khoá tạm chỉ dùng khi phát triển, KHÔNG dùng ở production.
const DEV_SECRET = 'dev-only-secret-doi-truoc-khi-trien-khai';
let warnedAboutDevSecret = false;

function getSecret() {
  if (env.jwtSecret) return env.jwtSecret;

  if (env.nodeEnv === 'production') {
    throw new Error('Thiếu biến môi trường JWT_SECRET — bắt buộc khi chạy production');
  }

  if (!warnedAboutDevSecret) {
    warnedAboutDevSecret = true;
    logger.warn('Chưa cấu hình JWT_SECRET, đang dùng khoá tạm cho môi trường phát triển.', {
      module: 'auth',
    });
  }
  return DEV_SECRET;
}

/**
 * Ký token cho admin. Payload gọn để không lộ dữ liệu, chỉ gồm:
 *   sub: id người dùng · role · tv: tokenVersion (đổi mật khẩu -> token cũ hết hiệu lực)
 */
function signToken(user) {
  return jwt.sign({ role: user.role, tv: user.tokenVersion || 0 }, getSecret(), {
    subject: String(user.id || user._id),
    expiresIn: env.jwtExpiresIn,
    issuer: ISSUER,
  });
}

/** Ném lỗi nếu token sai/hết hạn; trả payload nếu hợp lệ. */
function verifyToken(token) {
  return jwt.verify(token, getSecret(), { issuer: ISSUER });
}

module.exports = { signToken, verifyToken, ISSUER };

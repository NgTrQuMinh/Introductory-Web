const rateLimit = require('express-rate-limit');

const env = require('../config/env');

function minutes(ms) {
  return Math.round(ms / 60000);
}

/**
 * Giới hạn tần suất theo IP. Trả đúng định dạng lỗi của API:
 *   429 { success: false, error: { code: 'TOO_MANY_REQUESTS', message } }
 */
function createLimiter({ windowMs, limit, message, skipSuccessfulRequests = false, skip }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests,
    skip,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        error: { code: 'TOO_MANY_REQUESTS', message },
      });
    },
  });
}

/** Đăng nhập: 10 lượt / 15 phút mỗi IP (0.2 mục 6.2). Đăng nhập thành công không bị tính. */
const loginLimiter = createLimiter({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.loginMax,
  message: `Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ${minutes(env.rateLimit.windowMs)} phút.`,
  skipSuccessfulRequests: true,
});

/**
 * Gửi liên hệ: 5 lượt / 10 phút mỗi IP (0.2 mục 6.2).
 * Route POST /contact chưa làm (thuộc phần API nội dung) — dùng limiter này khi thêm route.
 */
const contactLimiter = createLimiter({
  windowMs: env.rateLimit.contactWindowMs,
  limit: env.rateLimit.contactMax,
  message: `Bạn đã gửi liên hệ quá nhiều lần. Vui lòng thử lại sau ${minutes(env.rateLimit.contactWindowMs)} phút.`,
});

/**
 * Đặt lịch hẹn: 5 lượt / 10 phút mỗi IP (WBS 5.5), cùng mức form liên hệ.
 */
const appointmentLimiter = createLimiter({
  windowMs: env.rateLimit.appointmentWindowMs,
  limit: env.rateLimit.appointmentMax,
  message: `Bạn đã gửi yêu cầu đặt lịch quá nhiều lần. Vui lòng thử lại sau ${minutes(env.rateLimit.appointmentWindowMs)} phút.`,
});

/** Chặn quét/abuse toàn API. Bỏ qua /health để giám sát không bị khoá. */
const apiLimiter = createLimiter({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.globalMax,
  message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.',
  skip: (req) => req.path === '/health' || req.path.startsWith('/health/'),
});

module.exports = { createLimiter, loginLimiter, contactLimiter, appointmentLimiter, apiLimiter };

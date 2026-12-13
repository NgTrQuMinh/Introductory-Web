const crypto = require('node:crypto');

const env = require('../config/env');

/**
 * Mã hoá IP một chiều để chống spam mà không lưu IP thô (0.2 mục 9, 3.2 mục 7).
 * Salt lấy từ `CONTACT_IP_SALT`; nếu chưa đặt thì dùng `JWT_SECRET` để production
 * vẫn có khoá riêng thay vì một hằng số ai cũng biết.
 */
const FALLBACK_SALT = 'nhago-contact-ip-dev';

function hashIp(ip, salt = env.contactIpSalt || env.jwtSecret || FALLBACK_SALT) {
  return crypto
    .createHash('sha256')
    .update(`${salt}:${String(ip || '')}`)
    .digest('hex');
}

module.exports = { hashIp, FALLBACK_SALT };

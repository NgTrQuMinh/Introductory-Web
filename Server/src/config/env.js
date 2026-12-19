const path = require('node:path');
const dotenv = require('dotenv');

// Nạp .env ở thư mục gốc của Server (quiet: không in dòng "injected env" lẫn vào log winston)
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/**
 * TRUST_PROXY: '' => false (chạy trực tiếp), '1' => số hop, 'loopback' => chuỗi Express hiểu.
 * Chỉ bật khi server nằm sau proxy, nếu không kẻ gửi header X-Forwarded-For giả sẽ lách rate limit.
 */
function parseTrustProxy(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (/^\d+$/.test(raw)) return Number(raw);
  if (raw === 'true') return true;
  return raw;
}

function parseBoolean(value) {
  return /^(1|true|yes|on)$/i.test(String(value || '').trim());
}

// Thư mục upload: đường dẫn tuyệt đối (vd: /var/data/uploads trên Render Persistent Disk)
// được giữ nguyên; đường dẫn tương đối tính từ thư mục Server/.
function resolveUploadDir(value) {
  const raw = (value || '').trim() || 'public/uploads';
  if (path.isAbsolute(raw)) return raw;
  return path.resolve(__dirname, '../../', raw);
}

// Cổng 465 mặc định dùng TLS ngay từ đầu; 587/25 dùng STARTTLS.
const smtpPort = Number(process.env.SMTP_PORT) || 587;

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  appName: process.env.APP_NAME || 'Website giới thiệu',
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  // Một số máy Windows để resolver nội bộ (127.0.0.1) không trả lời truy vấn SRV
  // => không phân giải được mongodb+srv. Điền DNS_SERVERS để Node dùng DNS công cộng.
  dnsServers: (process.env.DNS_SERVERS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  // Khoá ký JWT. Bắt buộc ở production; khi phát triển có thể để trống (dùng khoá tạm).
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  // Salt riêng để băm IP chống spam liên hệ (không lưu IP thô). Đặt ở production;
  // nếu trống thì dùng JWT_SECRET, cuối cùng mới đến hằng số chỉ dành cho máy dev.
  contactIpSalt: (process.env.CONTACT_IP_SALT || '').trim(),
  // Gửi mail báo chủ cơ sở khi có tin nhắn mới (WBS 5.2).
  // Thiếu SMTP_HOST hoặc MAIL_TO => bỏ qua gửi mail, tin nhắn vẫn lưu CSDL bình thường.
  mail: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: smtpPort,
    secure: process.env.SMTP_SECURE ? parseBoolean(process.env.SMTP_SECURE) : smtpPort === 465,
    user: (process.env.SMTP_USER || '').trim(),
    pass: process.env.SMTP_PASS || '',
    from:
      (process.env.MAIL_FROM || '').trim() ||
      `${process.env.APP_NAME || 'Website giới thiệu'} <no-reply@localhost>`,
    to: (process.env.MAIL_TO || '').trim(),
    timeoutMs: Number(process.env.SMTP_TIMEOUT_MS) || 10000,
  },
  // Upload ảnh (WBS 5.3): thư mục lưu file + dung lượng tối đa mỗi ảnh.
  // Mặc định Server/public/uploads được phục vụ tại /uploads.
  upload: {
    dir: resolveUploadDir(process.env.UPLOAD_DIR),
    maxBytes: Number(process.env.UPLOAD_MAX_BYTES) || 2 * 1024 * 1024,
  },
  // Bản build production của Client (Vite xuất ra Client/dist), Express phục vụ ở production (WBS 7.2).
  clientDistDir: path.resolve(__dirname, '../../../Client/dist'),
  // Hạn token: 7 ngày theo 0.2 mục 6.3 (F06.1)
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Ghi log (WBS 5.6): mức log + thư mục file log, tính từ Server/.
  // Logger tự chuẩn hoá lại mức log; giá trị lạ quay về 'http'.
  log: {
    level: (process.env.LOG_LEVEL || 'http').trim().toLowerCase() || 'http',
    dir: path.resolve(__dirname, '../../', (process.env.LOG_DIR || 'logs').trim() || 'logs'),
  },
  // Số hop proxy tin cậy (đặt khi chạy sau nginx/Cloudflare để rate limit đọc đúng IP)
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  // Giới hạn tần suất (0.2 mục 6.2: login 10/15 phút, contact 5/10 phút)
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    contactWindowMs: Number(process.env.RATE_LIMIT_CONTACT_WINDOW_MS) || 10 * 60 * 1000,
    loginMax: Number(process.env.RATE_LIMIT_LOGIN_MAX) || 10,
    contactMax: Number(process.env.RATE_LIMIT_CONTACT_MAX) || 5,
    // Đặt lịch (WBS 5.5): mặc định 5 lượt / 10 phút mỗi IP, cùng mức với form liên hệ.
    appointmentWindowMs: Number(process.env.RATE_LIMIT_APPOINTMENT_WINDOW_MS) || 10 * 60 * 1000,
    appointmentMax: Number(process.env.RATE_LIMIT_APPOINTMENT_MAX) || 5,
    globalMax: Number(process.env.RATE_LIMIT_GLOBAL_MAX) || 600,
  },
};

module.exports = env;

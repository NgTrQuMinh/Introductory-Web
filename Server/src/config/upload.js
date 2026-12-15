const env = require('./env');

/**
 * Loại ảnh được phép upload (WBS 5.3 — 0.2 mục 6.3 #25: jpg/png/webp).
 * `extension` là đuôi tự đặt lại, KHÔNG dùng tên/đuôi do client gửi.
 */
const ALLOWED_IMAGE_TYPES = Object.freeze({
  'image/jpeg': { extension: '.jpg', label: 'JPG' },
  'image/png': { extension: '.png', label: 'PNG' },
  'image/webp': { extension: '.webp', label: 'WebP' },
});

const UPLOAD_DIR = env.upload.dir;
const MAX_UPLOAD_BYTES = env.upload.maxBytes;

/** Dung lượng hiển thị trong thông báo lỗi, ví dụ "2MB". */
function maxUploadLabel() {
  return `${Math.round((MAX_UPLOAD_BYTES / (1024 * 1024)) * 10) / 10}MB`;
}

module.exports = { ALLOWED_IMAGE_TYPES, UPLOAD_DIR, MAX_UPLOAD_BYTES, maxUploadLabel };

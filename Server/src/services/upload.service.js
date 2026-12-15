const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const ApiError = require('../utils/ApiError');
const {
  ALLOWED_IMAGE_TYPES,
  UPLOAD_DIR,
  MAX_UPLOAD_BYTES,
  maxUploadLabel,
} = require('../config/upload');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Nhận diện ảnh bằng chữ ký nhị phân, không tin `Content-Type` do client khai.
 * Trả `null` nếu không phải JPG/PNG/WebP.
 */
function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 3) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return 'image/png';
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Lưu một ảnh đã qua multer vào thư mục upload.
 * Tên file do server sinh, không dùng tên gốc của client (tránh path traversal).
 */
async function saveImage(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw ApiError.badRequest('Tệp tải lên rỗng, vui lòng chọn ảnh khác.');
  }

  if (file.buffer.length > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'PAYLOAD_TOO_LARGE', `Ảnh tối đa ${maxUploadLabel()}.`);
  }

  const detected = detectImageType(file.buffer);
  if (!detected) {
    throw ApiError.badRequest('Tệp tải lên không phải ảnh JPG, PNG hoặc WebP hợp lệ.');
  }

  if (detected !== file.mimetype) {
    throw ApiError.badRequest('Loại ảnh không khớp với nội dung tệp, vui lòng chọn lại.');
  }

  const filename = `image-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${
    ALLOWED_IMAGE_TYPES[detected].extension
  }`;

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), file.buffer, { flag: 'wx' });

  return {
    url: `/uploads/${filename}`,
    filename,
    mimetype: detected,
    size: file.buffer.length,
  };
}

module.exports = { detectImageType, saveImage };

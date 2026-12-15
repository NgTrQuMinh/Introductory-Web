const multer = require('multer');

const ApiError = require('../utils/ApiError');
const { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, maxUploadLabel } = require('../config/upload');

const upload = multer({
  // Giữ file trong RAM để kiểm tra chữ ký ảnh trước khi ghi ra đĩa.
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
    fields: 10,
    fieldSize: 1024 * 1024,
    parts: 12,
  },
  fileFilter(_req, file, callback) {
    if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
      return callback(ApiError.badRequest('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.'));
    }
    return callback(null, true);
  },
});

/**
 * Nhận đúng một file trong trường `image` (multipart/form-data).
 * Chuyển lỗi multer sang lỗi API tiếng Việt thay vì để lộ thông báo thư viện.
 */
function uploadSingleImage(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, 'PAYLOAD_TOO_LARGE', `Ảnh tối đa ${maxUploadLabel()}.`));
      }

      if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(ApiError.badRequest('Chỉ gửi một ảnh trong trường "image".'));
      }

      return next(ApiError.badRequest('Không đọc được ảnh tải lên, vui lòng thử lại.'));
    }

    return next(error);
  });
}

module.exports = { uploadSingleImage };

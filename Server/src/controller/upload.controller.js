const ApiError = require('../utils/ApiError');
const service = require('../services/upload.service');

/**
 * POST /api/upload — nhận một ảnh JPG/PNG/WebP (WBS 5.3).
 * Chỉ admin đã đăng nhập mới gọi được; file đã được multer kiểm tra loại + dung lượng.
 */
async function create(req, res) {
  if (!req.file) {
    throw ApiError.badRequest('Vui lòng chọn ảnh cần tải lên trong trường "image".');
  }

  const data = await service.saveImage(req.file);
  return res.status(201).json({ success: true, data });
}

module.exports = { create };

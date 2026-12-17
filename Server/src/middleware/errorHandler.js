const { logger, serializeError } = require('../config/logger');

/**
 * Chuyển lỗi của thư viện (body-parser, Mongoose) về lỗi 4xx có mã rõ ràng.
 * Trả null nếu đây là lỗi khác (giữ nguyên status/message gốc).
 */
function describeKnownError(err) {
  // JSON gửi lên sai cú pháp
  if (err.type === 'entity.parse.failed') {
    return { status: 400, code: 'INVALID_JSON', message: 'Nội dung JSON không hợp lệ' };
  }

  // Body vượt giới hạn 100KB
  if (err.type === 'entity.too.large') {
    return {
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Dữ liệu gửi lên quá lớn (tối đa 100KB)',
    };
  }

  // :id không phải ObjectId (trường hợp service quên kiểm tra)
  if (err.name === 'CastError') {
    return { status: 400, code: 'INVALID_ID', message: 'ID không hợp lệ' };
  }

  // Model.validate() thất bại (vd: dữ liệu cũ hoặc cập nhật trực tiếp trong service)
  if (err.name === 'ValidationError' && err.errors) {
    return {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Dữ liệu không hợp lệ',
      details: Object.values(err.errors).map((item) => ({
        field: item.path,
        message: item.message,
      })),
    };
  }

  // Trùng khoá unique (email, slug...)
  if (err.code === 11000) {
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : null;
    return {
      status: 409,
      code: 'CONFLICT',
      message: field ? `Giá trị "${field}" đã tồn tại` : 'Dữ liệu đã tồn tại (trùng khoá)',
    };
  }

  return null;
}

/**
 * Xử lý lỗi tập trung cho toàn bộ API.
 * - 4xx: trả thông báo tiếng Việt + `details` nếu có, ghi log mức `warn` qua winston.
 * - 5xx: ghi log mức `error` kèm stack + mã yêu cầu, KHÔNG trả stack/chi tiết nội bộ ra ngoài.
 */
module.exports = function errorHandler(err, req, res, next) {
  // Nếu header đã gửi (vd: lỗi khi đang stream) thì để Express đóng kết nối.
  if (res.headersSent) return next(err);

  let status = Number(err.status || err.statusCode) || 500;
  if (status < 400 || status > 599) status = 500;

  let code = typeof err.code === 'string' ? err.code : null;
  let message = err.message;
  let details = err.details;

  const known = describeKnownError(err);
  if (known) {
    status = known.status;
    code = known.code;
    message = known.message;
    details = known.details || details;
  }

  // Chỉ ghi metadata an toàn: không log body/header để tránh lộ mật khẩu, token.
  const context = {
    module: 'errorHandler',
    requestId: req.id || '-',
    method: req.method,
    url: req.originalUrl,
  };

  if (status >= 500) {
    logger.error('Lỗi máy chủ khi xử lý yêu cầu', {
      ...context,
      status,
      code: code || 'INTERNAL',
      err: serializeError(err),
    });
    message = 'Đã có lỗi xảy ra, vui lòng thử lại sau.';
    code = code || 'INTERNAL';
    details = undefined; // không lộ chi tiết nội bộ
  } else {
    logger.warn('Yêu cầu thất bại', {
      ...context,
      status,
      code: code || 'ERROR',
    });
  }

  const error = {
    code: code || 'ERROR',
    message: message || 'Yêu cầu lỗi.',
  };

  // details chỉ dùng cho lỗi 4xx do người dùng gửi sai (vd: từng trường validation)
  if (status < 500 && Array.isArray(details) && details.length > 0) {
    error.details = details;
  }

  // Chuẩn HTTP: 401 nên kèm WWW-Authenticate để client biết dùng Bearer token.
  if (status === 401) {
    res.set('WWW-Authenticate', 'Bearer');
  }

  res.status(status).json({ success: false, error });
};

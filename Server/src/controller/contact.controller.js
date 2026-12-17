const crypto = require('node:crypto');

const service = require('../services/contact.service');
const mailService = require('../services/mail.service');
const { logger, serializeError } = require('../config/logger');

/** Mã giả 24 ký tự hex giống ObjectId để phản hồi spam không khác gì tin thật. */
function fakeId() {
  return crypto.randomBytes(12).toString('hex');
}

/**
 * POST /api/contact — nhận tin từ form Liên hệ (0.2 F05).
 *
 * - Honeypot `website` có giá trị: giả lập thành công, **không ghi CSDL** để bot
 *   không biết mình đã bị chặn.
 * - Sau khi lưu, gửi mail báo chủ cơ sở (5.2). Mail lỗi/chưa cấu hình **không** làm
 *   hỏng yêu cầu: tin đã nằm trong CSDL nên vẫn trả `201`.
 * - Trả `201` kèm `{ id, createdAt }`; không trả lại nội dung/SĐT để tránh lộ dữ liệu.
 */
async function create(req, res) {
  const { website, ...input } = req.validated.body;

  if (website) {
    return res.status(201).json({
      success: true,
      data: { id: fakeId(), createdAt: new Date().toISOString() },
    });
  }

  const message = await service.create({
    input,
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });

  try {
    await mailService.sendContactNotification(message, { requestId: req.id });
  } catch (error) {
    // Lớp bảo hiểm cuối: mail service đã tự bắt lỗi, nhưng không để lỗi mail làm hỏng API.
    logger.error('Không gửi được mail báo chủ cơ sở', {
      module: 'contact',
      requestId: req.id || undefined,
      err: serializeError(error),
    });
  }

  return res.status(201).json({
    success: true,
    data: { id: message.id, createdAt: message.createdAt },
  });
}

module.exports = { create };

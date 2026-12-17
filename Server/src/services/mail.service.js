const nodemailer = require('nodemailer');

const env = require('../config/env');
const { logger, serializeError } = require('../config/logger');

/** Chỉ tạo transporter khi thật sự cần, để máy chưa cấu hình SMTP vẫn khởi động bình thường. */
let transporter = null;
let warnedMissingConfig = false;

/**
 * Đã đủ cấu hình để gửi mail chưa?
 * Cần SMTP_HOST và MAIL_TO; SMTP_USER/SMTP_PASS chỉ bắt buộc với máy chủ cần đăng nhập.
 */
function isMailConfigured() {
  return Boolean(env.mail.host && env.mail.to);
}

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined,
      connectionTimeout: env.mail.timeoutMs,
      greetingTimeout: env.mail.timeoutMs,
      socketTimeout: env.mail.timeoutMs,
    });
  }

  return transporter;
}

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Chặn chèn HTML từ nội dung khách nhập vào email của chủ quán. */
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

/** Tiêu đề mail là một dòng: bỏ xuống dòng để tránh chèn header. */
function oneLine(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return String(value ?? '');
  return `${dateFormatter.format(date)} (giờ Việt Nam)`;
}

function messageIdOf(message) {
  return String(message?.id || message?._id || '');
}

/**
 * Soạn nội dung mail báo chủ cơ sở (WBS 5.2).
 * Trả cả `text` (mail client chặn HTML) và `html`; mọi dữ liệu khách nhập đều được escape.
 */
function renderContactEmail(message) {
  const name = String(message?.name || '');
  const phone = String(message?.phone || '');
  const email = String(message?.email || '');
  const content = String(message?.content || '');
  const createdAt = formatDate(message?.createdAt);
  const id = messageIdOf(message);

  const subject = `[${oneLine(env.appName)}] Tin nhắn mới từ ${oneLine(name)}`;
  const emailText = email || 'Không để lại';

  const text = [
    'Có tin nhắn liên hệ mới từ website.',
    '',
    `Họ tên: ${name}`,
    `Số điện thoại: ${phone}`,
    `Email: ${emailText}`,
    `Thời gian: ${createdAt}`,
    `Mã tin: ${id || 'Không rõ'}`,
    '',
    'Nội dung:',
    content,
    '',
    '---',
    'Email tự động từ website. Nếu khách có để lại email, bấm Trả lời để nhắn lại trực tiếp.',
  ].join('\n');

  const row = (label, value) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap">${label}</td>` +
    `<td style="padding:6px 0;color:#111827;font-weight:600">${value}</td></tr>`;

  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f1e8;font-family:Arial,Helvetica,sans-serif;color:#111827">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px">
      <h1 style="margin:0 0 4px;font-size:20px">Tin nhắn liên hệ mới</h1>
      <p style="margin:0 0 16px;color:#6b7280">Website vừa nhận một tin nhắn từ khách.</p>
      <table style="border-collapse:collapse;font-size:14px">
        ${row('Họ tên', escapeHtml(name))}
        ${row('Số điện thoại', escapeHtml(phone))}
        ${row('Email', escapeHtml(emailText))}
        ${row('Thời gian', escapeHtml(createdAt))}
        ${row('Mã tin', escapeHtml(id || 'Không rõ'))}
      </table>
      <h2 style="margin:20px 0 8px;font-size:16px">Nội dung</h2>
      <div style="white-space:pre-wrap;background:#f9fafb;border-left:3px solid #b45309;padding:12px;font-size:14px;line-height:1.6">${escapeHtml(content)}</div>
      <p style="margin:20px 0 0;font-size:12px;color:#6b7280">
        Email tự động từ website. Nếu khách có để lại email, bấm Trả lời để nhắn lại trực tiếp.
      </p>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

/**
 * Gửi mail báo chủ cơ sở. Không bao giờ ném lỗi ra ngoài:
 * mail lỗi hay chưa cấu hình thì tin nhắn vẫn đã lưu và API vẫn trả 201.
 *
 * @param {object} message Bản ghi `messages` (Mongoose document hoặc object thường)
 * @param {{ transporter?: object, requestId?: string }} [options] `transporter` dùng khi test
 * @returns {Promise<{sent: boolean, reason?: string, messageId?: string, accepted?: string[]}>}
 */
async function sendContactNotification(message, options = {}) {
  const injected = options.transporter;
  const ready = injected || isMailConfigured();

  if (!ready) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      logger.warn(
        'Chưa cấu hình SMTP_HOST/MAIL_TO — bỏ qua gửi mail báo chủ cơ sở. Tin nhắn vẫn được lưu.',
        { module: 'mail' },
      );
    }
    return { sent: false, reason: 'unconfigured' };
  }

  const { subject, text, html } = renderContactEmail(message);
  const id = messageIdOf(message);

  try {
    const info = await (injected || getTransporter()).sendMail({
      from: env.mail.from,
      to: env.mail.to,
      replyTo: message?.email || undefined,
      subject,
      text,
      html,
    });

    // Ethereal trả về mã xem trước; nhà cung cấp khác thì hàm này trả false.
    const previewUrl = nodemailer.getTestMessageUrl(info);

    logger.info('Đã gửi mail báo tin nhắn mới', {
      module: 'mail',
      requestId: options.requestId || undefined,
      contactId: id || undefined,
      messageId: info.messageId,
      to: env.mail.to,
      previewUrl: previewUrl || undefined,
    });

    return {
      sent: true,
      messageId: info.messageId,
      accepted: info.accepted,
      previewUrl: previewUrl || undefined,
    };
  } catch (error) {
    // Chỉ ghi mã lỗi + thông điệp; không in mật khẩu SMTP hay toàn bộ cấu hình.
    logger.error('Gửi mail báo tin nhắn thất bại', {
      module: 'mail',
      requestId: options.requestId || undefined,
      contactId: id || undefined,
      to: env.mail.to,
      code: error.code || error.name,
      err: serializeError(error),
    });
    return { sent: false, reason: 'error' };
  }
}

module.exports = {
  isMailConfigured,
  escapeHtml,
  renderContactEmail,
  sendContactNotification,
};

const { Message } = require('../model');
const { hashIp } = require('../utils/ipHash');

/**
 * Lưu một tin nhắn liên hệ (WBS 5.1).
 * Chỉ nhận đúng 4 trường người dùng nhập; `isRead` để model mặc định `false`,
 * `ipHash` và `userAgent` do server tự tính, không lấy từ client.
 */
function create({ input, ip, userAgent }) {
  return Message.create({
    name: input.name,
    phone: input.phone,
    email: input.email || '',
    content: input.content,
    ipHash: hashIp(ip),
    userAgent: String(userAgent || '').slice(0, 300),
  });
}

module.exports = { create };

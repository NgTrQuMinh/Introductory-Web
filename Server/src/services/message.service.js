const { Message } = require('../model');
const ApiError = require('../utils/ApiError');

/**
 * Danh sách tin nhắn liên hệ cho quản trị (F06.4, WBS 4.8).
 * Mới nhất trước; `unread` luôn là tổng số tin chưa đọc toàn hệ thống để huy hiệu
 * trên giao diện không đổi theo bộ lọc đang chọn.
 */
async function list({ page, limit, isRead }) {
  const filter = {};
  if (typeof isRead === 'boolean') filter.isRead = isRead;

  const [items, total, unread] = await Promise.all([
    Message.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Message.countDocuments(filter),
    Message.countDocuments({ isRead: false }),
  ]);

  return { items, total, unread, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getById(id) {
  const message = await Message.findById(id);
  if (!message) throw ApiError.notFound('Không tìm thấy tin nhắn');
  return message;
}

/** Đánh dấu đã đọc; gọi lại nhiều lần vẫn trả nguyên bản ghi. */
async function markRead(id) {
  const message = await getById(id);
  if (!message.isRead) {
    message.isRead = true;
    await message.save();
  }
  return message;
}

/** Xoá hẳn tin nhắn (model không có xoá mềm). */
async function remove(id) {
  const deleted = await Message.findByIdAndDelete(id);
  if (!deleted) throw ApiError.notFound('Không tìm thấy tin nhắn');
  return deleted;
}

module.exports = { list, getById, markRead, remove };

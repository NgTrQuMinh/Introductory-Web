const { Item, Category, Message } = require('../model');

/** Số liệu tổng quan quản trị (F06.2, WBS 4.8). */
async function overview() {
  const [items, categories, unreadMessages, latestMessages] = await Promise.all([
    Item.countDocuments(),
    Category.countDocuments(),
    Message.countDocuments({ isRead: false }),
    Message.find().sort({ createdAt: -1, _id: -1 }).limit(5),
  ]);

  return { items, categories, unreadMessages, latestMessages };
}

module.exports = { overview };

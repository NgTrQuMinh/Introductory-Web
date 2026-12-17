const dns = require('node:dns');
const mongoose = require('mongoose');
const env = require('./env');
const { logger, serializeError } = require('./logger');

// Phải chạy trước mongoose.connect vì mongoose dùng resolver của Node để đọc SRV record
if (env.dnsServers.length > 0) {
  dns.setServers(env.dnsServers);
  logger.info('Dùng DNS riêng cho truy vấn SRV', {
    module: 'db',
    servers: env.dnsServers.join(', '),
  });
}

const STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Kết nối MongoDB. Không làm sập server nếu thiếu URI hoặc kết nối lỗi —
 * /api/health sẽ phản ánh trạng thái thật của DB.
 */
async function connectDatabase() {
  if (!env.mongoUri) {
    logger.warn('Chưa cấu hình MONGODB_URI — server chạy không có CSDL.', { module: 'db' });
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
    logger.info('Đã kết nối MongoDB Atlas.', { module: 'db' });
    return true;
  } catch (error) {
    // Chỉ ghi name/message/stack của lỗi, không ghi chuỗi kết nối hay mật khẩu trong env.
    logger.error('Kết nối CSDL thất bại', { module: 'db', err: serializeError(error) });
    return false;
  }
}

function getDbState() {
  return STATES[mongoose.connection.readyState] || 'unknown';
}

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDatabase, disconnectDatabase, getDbState, isDbReady };

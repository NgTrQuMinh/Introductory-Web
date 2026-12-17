// Tiện ích dùng chung cho bộ test API bằng Jest + Supertest (WBS 6.1).
// CSDL là MongoDB thật trong bộ nhớ (mongodb-memory-server), không đụng Atlas.
const os = require('node:os');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const { User, Category, Item, Message } = require('../src/model');
const mailService = require('../src/services/mail.service');
const { loginLimiter, contactLimiter, appointmentLimiter } = require('../src/middleware/rateLimit');

// Ghim bản mongod 8.2.6 để dùng cache máy và tái lập giữa các máy; có thể đổi bằng MONGOMS_VERSION.
// [giả định] Lần chạy đầu trên máy chưa có cache cần mạng để mongodb-memory-server tải mongod.
const MONGOD_VERSION = process.env.MONGOMS_VERSION || '8.2.6';
const RATE_LIMIT_KEYS = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

const ADMIN = {
  email: 'admin@nhago.vn',
  name: 'Chủ quán',
  password: 'Admin@12345',
};

/** Khởi động MongoDB trong bộ nhớ và kết nối Mongoose; trả về hàm clear/stop. */
async function startTestDb() {
  const mongod = await MongoMemoryServer.create({ binary: { version: MONGOD_VERSION } });
  await mongoose.connect(mongod.getUri(), {
    dbName: 'nhago_test',
    // Driver mongodb 7.9 tự nạp adapter `os` bằng dynamic import(); Jest VM không hỗ trợ
    // dynamic import nên metadata handshake rỗng và mongod từ chối kết nối.
    // Truyền sẵn `node:os` để bỏ qua dynamic import trong môi trường test.
    runtimeAdapters: { os },
  });

  // Chờ index unique (slug, email) được dựng xong để test 409 trùng khoá chạy thật.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  return {
    async clear() {
      await Promise.all(
        Object.values(mongoose.connection.collections).map((collection) =>
          collection.deleteMany({}),
        ),
      );
    },
    async stop() {
      await mongoose.disconnect();
      await mongod.stop();
    },
  };
}

/** Xoá bộ đếm rate limit trong RAM giữa các test (cùng IP localhost). */
function resetRateLimits() {
  for (const limiter of [loginLimiter, contactLimiter, appointmentLimiter]) {
    for (const key of RATE_LIMIT_KEYS) limiter.resetKey(key);
  }
}

/** Tạo tài khoản admin thật (bcrypt 12 vòng) để test đăng nhập. */
async function createAdmin(overrides = {}) {
  const data = { ...ADMIN, ...overrides };
  const user = new User({ email: data.email, name: data.name, role: 'admin' });
  await user.setPassword(data.password);
  await user.save();
  return user;
}

/** Gọi API đăng nhập thật bằng supertest, trả về token JWT. */
async function getAdminToken(credentials = ADMIN) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: credentials.email, password: credentials.password })
    .expect(200);

  return res.body.data.token;
}

/** Gắn header Authorization Bearer cho một request supertest. */
function withAuth(testRequest, token) {
  return testRequest.set('Authorization', `Bearer ${token}`);
}

module.exports = {
  app,
  request,
  mongoose,
  User,
  Category,
  Item,
  Message,
  mailService,
  ADMIN,
  startTestDb,
  resetRateLimits,
  createAdmin,
  getAdminToken,
  withAuth,
};

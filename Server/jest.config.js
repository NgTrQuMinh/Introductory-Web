/** Cấu hình Jest cho bộ test API (WBS 6.1). Test đơn vị vẫn chạy bằng `node --test`. */
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/test-api'],
  testMatch: ['**/*.spec.js'],
  setupFiles: ['<rootDir>/test-api/env.setup.js'],
  // Mỗi tệp dùng chung một MongoDB trong bộ nhớ (mongodb-memory-server); chạy tuần tự cho ổn định.
  maxWorkers: 1,
  testTimeout: 30000,
  clearMocks: true,
};

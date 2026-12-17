// Chạy trước khi nạp app/env (dotenv không ghi đè biến môi trường đã có sẵn).
// Đặt biến test tường minh để bộ test API không phụ thuộc Server/.env thật và không gửi mail thật.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'khoa-test-api-jest-supertest';
process.env.JWT_EXPIRES_IN = '7d';
process.env.SMTP_HOST = '';
process.env.MAIL_TO = '';
process.env.DNS_SERVERS = '';

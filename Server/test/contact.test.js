// Kiểm thử `POST /api/contact` (WBS 5.1) không cần MongoDB:
// `Message.create` được thay bằng hàm ghi lại dữ liệu, còn validate/rate limit chạy thật.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after, beforeEach } = require('node:test');

const app = require('../src/app');
const { Message } = require('../src/model');
const { contactLimiter } = require('../src/middleware/rateLimit');
const mailService = require('../src/services/mail.service');
const { contactCreateSchema } = require('../src/validation/contact.validation');
const { hashIp, FALLBACK_SALT } = require('../src/utils/ipHash');

const VALID = {
  name: 'Chị Lan',
  phone: '0912 345 678',
  email: 'lan@example.com',
  content: 'Quán còn bàn cho 4 người tối nay không ạ?',
};

/** Trả về map `field -> thông báo lỗi đầu tiên` để so khớp tiếng Việt. */
function issues(payload) {
  const result = contactCreateSchema.safeParse(payload);
  assert.equal(result.success, false, 'payload phải không hợp lệ');

  const map = {};
  for (const issue of result.error.issues) {
    const field = issue.path.join('.');
    if (!(field in map)) map[field] = issue.message;
  }
  return map;
}

describe('contactCreateSchema', () => {
  it('nhận tin hợp lệ và trim khoảng trắng', () => {
    const result = contactCreateSchema.safeParse({
      ...VALID,
      name: '  Chị Lan  ',
      content: `  ${VALID.content}  `,
    });

    assert.equal(result.success, true);
    assert.equal(result.data.name, 'Chị Lan');
    assert.equal(result.data.content, VALID.content);
  });

  it('bắt buộc tên và báo đúng câu tiếng Việt', () => {
    assert.equal(issues({ ...VALID, name: '' }).name, 'Vui lòng nhập họ tên.');
    assert.equal(issues({ ...VALID, name: 'A' }).name, 'Họ tên cần ít nhất 2 ký tự.');
    assert.equal(issues({ ...VALID, name: 'a'.repeat(51) }).name, 'Họ tên tối đa 50 ký tự.');
  });

  it('SĐT: 8–12 số, cho phép +84 và dấu cách/chấm/gạch', () => {
    assert.equal(
      contactCreateSchema.safeParse({ ...VALID, phone: '+84 912 345 678' }).success,
      true,
    );
    assert.equal(contactCreateSchema.safeParse({ ...VALID, phone: '0905.123.456' }).success, true);
    assert.equal(issues({ ...VALID, phone: '12345' }).phone, 'Số điện thoại chưa đúng (8–12 số).');
    assert.equal(
      issues({ ...VALID, phone: 'abcdefgh' }).phone,
      'Số điện thoại chưa đúng (8–12 số).',
    );
  });

  it('email không bắt buộc nhưng phải đúng định dạng', () => {
    assert.equal(contactCreateSchema.safeParse({ ...VALID, email: '' }).success, true);
    assert.equal(issues({ ...VALID, email: 'sai-email' }).email, 'Email chưa đúng định dạng.');
    assert.equal(
      issues({ ...VALID, email: `${'a'.repeat(250)}@x.vn` }).email,
      'Email tối đa 254 ký tự.',
    );
  });

  it('nội dung 10–1000 ký tự', () => {
    assert.equal(
      issues({ ...VALID, content: 'Ngắn quá' }).content,
      'Nội dung cần ít nhất 10 ký tự.',
    );
    assert.equal(
      issues({ ...VALID, content: 'a'.repeat(1001) }).content,
      'Nội dung tối đa 1000 ký tự.',
    );
  });

  it('nhận honeypot mọi kiểu và bỏ các trường do server quản lý', () => {
    const result = contactCreateSchema.safeParse({
      ...VALID,
      website: 'http://spam.example',
      isRead: true,
      ipHash: 'gia-mao',
      userAgent: 'bot',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.website, 'http://spam.example');
    assert.equal('isRead' in result.data, false);
    assert.equal('ipHash' in result.data, false);
    assert.equal('userAgent' in result.data, false);
  });
});

describe('hashIp', () => {
  it('băm một chiều, ổn định và phụ thuộc salt', () => {
    const first = hashIp('203.0.113.5');
    const again = hashIp('203.0.113.5');

    assert.match(first, /^[0-9a-f]{64}$/);
    assert.equal(first, again);
    assert.notEqual(first, hashIp('203.0.113.6'));
    assert.notEqual(first, hashIp('203.0.113.5', 'salt-khac'));
    assert.notEqual(first, '203.0.113.5');
    assert.equal(FALLBACK_SALT.length > 0, true);
  });
});

describe('POST /api/contact', () => {
  let server;
  let baseUrl;
  let captured = [];
  let mailed = [];
  const originalCreate = Message.create;
  const originalSendContactNotification = mailService.sendContactNotification;
  const originalConsoleError = console.error;

  before(async () => {
    // Stub đúng một static của model, mọi thứ còn lại (zod, rate limit, error handler) chạy thật.
    Message.create = async (doc) => {
      captured.push(doc);
      return {
        ...doc,
        id: '652f1f77bcf86cd799439011',
        createdAt: new Date('2026-12-13T03:00:00.000Z'),
      };
    };

    // Không gửi mail thật trong test; chỉ ghi lại lời gọi để kiểm tra luồng 5.2.
    mailService.sendContactNotification = async (message) => {
      mailed.push(message);
      return { sent: true, messageId: '<test@local>' };
    };

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => {
    captured = [];
    mailed = [];
  });

  after(async () => {
    Message.create = originalCreate;
    mailService.sendContactNotification = originalSendContactNotification;
    console.error = originalConsoleError;
    await new Promise((resolve) => server.close(resolve));
  });

  async function post(body) {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  it('lưu tin hợp lệ, trả 201 và chỉ lộ id + createdAt', async () => {
    const res = await post({ ...VALID, name: `  ${VALID.name}  ` });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.deepEqual(Object.keys(res.body.data).sort(), ['createdAt', 'id']);
    assert.equal(res.body.data.id, '652f1f77bcf86cd799439011');
    assert.equal(res.body.data.createdAt, '2026-12-13T03:00:00.000Z');

    assert.equal(captured.length, 1);
    const saved = captured[0];
    assert.equal(saved.name, VALID.name);
    assert.equal(saved.phone, VALID.phone);
    assert.equal(saved.email, VALID.email);
    assert.equal(saved.content, VALID.content);
    assert.equal(saved.isRead, undefined, 'isRead phải để model mặc định false');
    assert.match(saved.ipHash, /^[0-9a-f]{64}$/);
    assert.notEqual(saved.ipHash, '127.0.0.1');
    assert.equal(typeof saved.userAgent, 'string');
    assert.equal(JSON.stringify(res.body).includes('ipHash'), false);

    assert.equal(mailed.length, 1, 'tin thật phải gửi mail báo chủ cơ sở');
    assert.equal(mailed[0].name, VALID.name);
    assert.equal(mailed[0].phone, VALID.phone);
    assert.equal(mailed[0].content, VALID.content);
    assert.equal(mailed[0].email, VALID.email);
  });

  it('client gửi isRead/ipHash/userAgent cũng bị bỏ qua', async () => {
    const res = await post({
      ...VALID,
      isRead: true,
      ipHash: 'gia-mao',
      userAgent: 'bot',
    });

    assert.equal(res.status, 201);
    assert.equal(captured.length, 1);
    assert.equal(captured[0].isRead, undefined);
    assert.notEqual(captured[0].ipHash, 'gia-mao');
    assert.match(captured[0].ipHash, /^[0-9a-f]{64}$/);
    assert.match(captured[0].userAgent, /node/i);
    assert.equal(mailed.length, 1);
  });

  it('honeypot có giá trị: giả lập thành công nhưng không ghi CSDL và không gửi mail', async () => {
    const res = await post({ ...VALID, website: 'http://spam.example' });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.id, /^[0-9a-f]{24}$/);
    assert.notEqual(res.body.data.id, '652f1f77bcf86cd799439011');
    assert.equal(captured.length, 0);
    assert.equal(mailed.length, 0, 'honeypot không được gửi mail');
  });

  it('dữ liệu sai trả 400 kèm details tiếng Việt theo từng ô', async () => {
    const res = await post({ name: 'A', phone: '123', email: 'sai', content: 'Ngắn' });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');

    const details = Object.fromEntries(
      res.body.error.details.map((item) => [item.field, item.message]),
    );
    assert.equal(details.name, 'Họ tên cần ít nhất 2 ký tự.');
    assert.equal(details.phone, 'Số điện thoại chưa đúng (8–12 số).');
    assert.equal(details.email, 'Email chưa đúng định dạng.');
    assert.equal(details.content, 'Nội dung cần ít nhất 10 ký tự.');
    assert.equal(captured.length, 0);
    assert.equal(mailed.length, 0);
  });

  it('mail báo chủ cơ sở lỗi: tin vẫn được lưu và API vẫn trả 201', async () => {
    mailService.sendContactNotification = async () => {
      throw new Error('SMTP tạm thời không phản hồi');
    };
    const silentError = console.error;
    console.error = () => {};

    try {
      const res = await post(VALID);

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(captured.length, 1, 'tin phải được lưu trước khi gửi mail');
      assert.equal(mailed.length, 0);
    } finally {
      console.error = silentError;
      mailService.sendContactNotification = async (message) => {
        mailed.push(message);
        return { sent: true, messageId: '<test@local>' };
      };
    }
  });

  it('quá 5 lượt / 10 phút từ cùng IP: lượt thứ 6 trả 429', async () => {
    // Đưa bộ đếm về 0 để test không phụ thuộc số lượt các test phía trên đã dùng.
    for (const key of ['127.0.0.1', '::1', '::ffff:127.0.0.1']) {
      contactLimiter.resetKey(key);
    }

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const allowed = await post({});
      assert.equal(allowed.status, 400, `lượt ${attempt} vẫn phải qua rate limit`);
    }

    const blocked = await post({});
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'TOO_MANY_REQUESTS');
    assert.match(blocked.body.error.message, /liên hệ quá nhiều lần/);
    assert.equal(captured.length, 0);
    assert.equal(mailed.length, 0);
  });
});

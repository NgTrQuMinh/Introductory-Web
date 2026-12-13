// Kiểm thử `POST /api/contact` (WBS 5.1) không cần MongoDB:
// `Message.create` được thay bằng hàm ghi lại dữ liệu, còn validate/rate limit chạy thật.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after, beforeEach } = require('node:test');

const app = require('../src/app');
const { Message } = require('../src/model');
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
  const originalCreate = Message.create;

  before(async () => {
    // Stub đúng một static của model, mọi thứ còn lại (zod, rate limit, error handler) chạy thật.
    Message.create = async (doc) => {
      captured.push(doc);
      return {
        id: '652f1f77bcf86cd799439011',
        createdAt: new Date('2026-12-13T03:00:00.000Z'),
      };
    };

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => {
    captured = [];
  });

  after(async () => {
    Message.create = originalCreate;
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
  });

  it('honeypot có giá trị: giả lập thành công nhưng không ghi CSDL', async () => {
    const res = await post({ ...VALID, website: 'http://spam.example' });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.id, /^[0-9a-f]{24}$/);
    assert.notEqual(res.body.data.id, '652f1f77bcf86cd799439011');
    assert.equal(captured.length, 0);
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
  });

  it('quá 5 lượt / 10 phút từ cùng IP: lượt thứ 6 trả 429', async () => {
    // Bốn request phía trên đã dùng 4 lượt; thêm một lượt nữa vẫn qua validate,
    // lượt kế tiếp mới bị chặn.
    const fifth = await post({});
    assert.equal(fifth.status, 400);

    const blocked = await post({});
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'TOO_MANY_REQUESTS');
    assert.match(blocked.body.error.message, /liên hệ quá nhiều lần/);
    assert.equal(captured.length, 0);
  });
});

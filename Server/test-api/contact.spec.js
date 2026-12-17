// Test API form liên hệ POST /api/contact bằng Jest + Supertest (WBS 6.1).
// Lưu thật vào MongoDB trong bộ nhớ; mail được spy để không gửi mail thật.
const {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} = require('@jest/globals');

const { app, request, Message, mailService, startTestDb, resetRateLimits } = require('./helpers');

const VALID = {
  name: 'Chị Lan',
  phone: '0912 345 678',
  email: 'lan@example.com',
  content: 'Quán còn bàn cho 4 người tối nay không ạ?',
};

let db;
let mailSpy;

beforeAll(async () => {
  db = await startTestDb();
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await Message.deleteMany({});
  resetRateLimits();
  mailSpy = jest
    .spyOn(mailService, 'sendContactNotification')
    .mockResolvedValue({ sent: false, reason: 'unconfigured' });
});

afterEach(() => {
  mailSpy.mockRestore();
});

describe('POST /api/contact', () => {
  it('gửi form hợp lệ trả 201, lưu messages thật và gọi mail kèm requestId', async () => {
    const res = await request(app)
      .post('/api/contact')
      .set('User-Agent', 'jest-supertest/1.0')
      .send({ ...VALID, name: '  Chị Lan  ', content: `  ${VALID.content}  ` });

    expect(res.status).toBe(201);
    expect(res.headers['x-request-id']).toEqual(expect.any(String));
    expect(res.body).toEqual({
      success: true,
      data: {
        id: expect.stringMatching(/^[0-9a-f]{24}$/),
        createdAt: expect.any(String),
      },
    });
    // Không trả lại nội dung/SĐT/email khách vừa gửi.
    expect(Object.keys(res.body.data).sort()).toEqual(['createdAt', 'id']);
    expect(JSON.stringify(res.body)).not.toContain(VALID.phone);
    expect(JSON.stringify(res.body)).not.toContain(VALID.content);

    const saved = await Message.findById(res.body.data.id).select('+ipHash +userAgent');
    expect(saved).not.toBeNull();
    expect(saved).toMatchObject({
      name: 'Chị Lan',
      phone: '0912 345 678',
      email: 'lan@example.com',
      content: VALID.content,
      isRead: false,
      userAgent: 'jest-supertest/1.0',
    });
    // Chỉ lưu hash IP 64 ký tự hex, không lưu IP thô.
    expect(saved.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(saved.ipHash).not.toContain('127.0.0.1');

    expect(mailSpy).toHaveBeenCalledTimes(1);
    const [mailMessage, mailOptions] = mailSpy.mock.calls[0];
    expect(String(mailMessage.id)).toBe(res.body.data.id);
    expect(mailOptions).toEqual({ requestId: res.headers['x-request-id'] });
  });

  it('dữ liệu sai trả 400 kèm lỗi tiếng Việt theo từng ô, không lưu CSDL và không gửi mail', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'A',
      phone: '12345',
      email: 'sai-email',
      content: 'Ngắn',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toBe('Dữ liệu không hợp lệ');

    const fields = Object.fromEntries(
      res.body.error.details.map((item) => [item.field, item.message]),
    );
    expect(fields.name).toBe('Họ tên cần ít nhất 2 ký tự.');
    expect(fields.phone).toBe('Số điện thoại chưa đúng (8–12 số).');
    expect(fields.email).toBe('Email chưa đúng định dạng.');
    expect(fields.content).toBe('Nội dung cần ít nhất 10 ký tự.');

    expect(await Message.countDocuments()).toBe(0);
    expect(mailSpy).not.toHaveBeenCalled();
  });

  it('honeypot website có giá trị: giả lập 201 nhưng không lưu CSDL, không gửi mail', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ ...VALID, website: 'http://spam.example' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^[0-9a-f]{24}$/);
    expect(await Message.countDocuments()).toBe(0);
    expect(mailSpy).not.toHaveBeenCalled();
  });

  it('mail lỗi vẫn giữ tin nhắn và trả 201 (mail không làm hỏng API)', async () => {
    mailSpy.mockRejectedValueOnce(new Error('SMTP hỏng'));

    const res = await request(app).post('/api/contact').send(VALID);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(await Message.countDocuments()).toBe(1);
    expect(mailSpy).toHaveBeenCalledTimes(1);
  });

  it('quá 5 lượt / 10 phút mỗi IP thì lượt thứ 6 trả 429 TOO_MANY_REQUESTS', async () => {
    for (let turn = 1; turn <= 5; turn += 1) {
      const res = await request(app)
        .post('/api/contact')
        .send({ ...VALID, content: `${VALID.content} (lượt ${turn})` });
      expect(res.status).toBe(201);
    }

    const blocked = await request(app).post('/api/contact').send(VALID);
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Bạn đã gửi liên hệ quá nhiều lần. Vui lòng thử lại sau 10 phút.',
      },
    });

    expect(await Message.countDocuments()).toBe(5);
    expect(mailSpy).toHaveBeenCalledTimes(5);
  });
});

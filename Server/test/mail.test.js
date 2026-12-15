// Kiểm thử soạn và gửi mail báo chủ cơ sở (WBS 5.2) — không cần SMTP thật.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, afterEach } = require('node:test');

const env = require('../src/config/env');
const {
  isMailConfigured,
  escapeHtml,
  renderContactEmail,
  sendContactNotification,
} = require('../src/services/mail.service');

const originalMail = { ...env.mail };
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
};

const MESSAGE = {
  id: '652f1f77bcf86cd799439011',
  name: 'Chị Lan',
  phone: '0912 345 678',
  email: 'lan@example.com',
  content: 'Quán còn bàn cho 4 người tối nay không ạ?',
  createdAt: new Date('2026-12-13T05:07:52.352Z'),
};

function configureMail(overrides = {}) {
  Object.assign(env.mail, {
    host: 'smtp.example.test',
    port: 587,
    secure: false,
    user: 'user@example.test',
    pass: 'mat-khau-thu',
    from: 'Website giới thiệu <no-reply@example.test>',
    to: 'chuquan@example.test',
    timeoutMs: 5000,
    ...overrides,
  });
}

afterEach(() => {
  Object.assign(env.mail, originalMail);
  Object.assign(console, originalConsole);
});

describe('cấu hình mail', () => {
  it('thiếu SMTP_HOST hoặc MAIL_TO thì coi như chưa cấu hình', () => {
    configureMail({ host: '', to: '' });
    assert.equal(isMailConfigured(), false);

    configureMail({ host: 'smtp.example.test', to: '' });
    assert.equal(isMailConfigured(), false);

    configureMail({ host: '', to: 'chuquan@example.test' });
    assert.equal(isMailConfigured(), false);

    configureMail();
    assert.equal(isMailConfigured(), true);
  });
});

describe('renderContactEmail', () => {
  it('soạn tiêu đề, bản text và bản HTML đủ thông tin', () => {
    configureMail();
    const mail = renderContactEmail(MESSAGE);

    assert.equal(mail.subject, '[Website giới thiệu] Tin nhắn mới từ Chị Lan');
    for (const part of ['Chị Lan', '0912 345 678', 'lan@example.com', MESSAGE.content]) {
      assert.equal(mail.text.includes(part), true, `bản text phải có ${part}`);
    }
    assert.match(mail.text, /Mã tin: 652f1f77bcf86cd799439011/);
    assert.match(mail.text, /giờ Việt Nam/);
    assert.match(mail.html, /Tin nhắn liên hệ mới/);
    assert.match(mail.html, /0912 345 678/);
  });

  it('escape HTML và giữ nguyên xuống dòng của nội dung', () => {
    configureMail();
    const mail = renderContactEmail({
      ...MESSAGE,
      name: 'Nguyễn <b>&</b>',
      email: '',
      content: '<script>alert("x")</script>\nDòng thứ hai',
    });

    assert.equal(mail.html.includes('<script>'), false, 'không được chèn thẻ script');
    assert.equal(mail.html.includes('&lt;script&gt;'), true);
    assert.equal(mail.html.includes('&amp;'), true);
    assert.equal(mail.html.includes('white-space:pre-wrap'), true);
    assert.equal(mail.text.includes('<script>alert("x")</script>'), true, 'bản text giữ nguyên');
    assert.equal(mail.text.includes('Không để lại'), true, 'email trống hiện rõ');
  });

  it('tiêu đề không cho chèn xuống dòng', () => {
    configureMail();
    const mail = renderContactEmail({ ...MESSAGE, name: 'Lan\r\nBcc: spam@example.test' });

    assert.equal(/[\r\n]/.test(mail.subject), false);
    assert.match(mail.subject, /Lan Bcc: spam@example.test/);
  });

  it('escapeHtml xử lý đủ 5 ký tự đặc biệt', () => {
    assert.equal(escapeHtml(`<>&"'`), '&lt;&gt;&amp;&quot;&#39;');
    assert.equal(escapeHtml(null), '');
  });
});

describe('sendContactNotification', () => {
  it('chưa cấu hình: không gửi, trả lý do để controller vẫn 201', async () => {
    configureMail({ host: '', to: '' });
    console.warn = () => {};

    const result = await sendContactNotification(MESSAGE);

    assert.equal(result.sent, false);
    assert.equal(result.reason, 'unconfigured');
  });

  it('gửi đúng người nhận, người gửi, replyTo và nội dung', async () => {
    configureMail();
    console.log = () => {};

    let payload = null;
    const transporter = {
      async sendMail(mail) {
        payload = mail;
        return { messageId: '<thu-nghiem@example.test>', accepted: ['chuquan@example.test'] };
      },
    };

    const result = await sendContactNotification(MESSAGE, {
      transporter,
      requestId: 'req-5.2',
    });

    assert.equal(result.sent, true);
    assert.equal(result.messageId, '<thu-nghiem@example.test>');
    assert.deepEqual(result.accepted, ['chuquan@example.test']);
    assert.equal(payload.to, 'chuquan@example.test');
    assert.equal(payload.from, 'Website giới thiệu <no-reply@example.test>');
    assert.equal(payload.replyTo, 'lan@example.com');
    assert.match(payload.subject, /Tin nhắn mới từ Chị Lan/);
    assert.equal(payload.text.includes(MESSAGE.content), true);
    assert.equal(payload.html.includes(MESSAGE.content), true);
  });

  it('khách không để email thì không đặt replyTo', async () => {
    configureMail();
    console.log = () => {};

    let payload = null;
    const transporter = {
      async sendMail(mail) {
        payload = mail;
        return { messageId: '<khong-reply@example.test>', accepted: [] };
      },
    };

    await sendContactNotification({ ...MESSAGE, email: '' }, { transporter });

    assert.equal(payload.replyTo, undefined);
    assert.equal(payload.text.includes('Không để lại'), true);
  });

  it('SMTP lỗi: bắt lỗi, trả sent=false và không ném ra ngoài', async () => {
    configureMail();
    console.error = () => {};

    const transporter = {
      async sendMail() {
        const error = new Error('535 Invalid login');
        error.code = 'EAUTH';
        throw error;
      },
    };

    const result = await sendContactNotification(MESSAGE, { transporter });

    assert.equal(result.sent, false);
    assert.equal(result.reason, 'error');
  });
});

// Test API bảo mật cơ bản (WBS 6.3): gọi API admin khi chưa đăng nhập và spam form.
// Bổ sung các khoảng trống của 6.1: upload, gallery, đặt lịch, đổi mật khẩu, token rác/hết hạn.
const fs = require('node:fs');
const jwt = require('jsonwebtoken');
const { describe, it, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');

const {
  app,
  request,
  startTestDb,
  resetRateLimits,
  createAdmin,
  getAdminToken,
  withAuth,
} = require('./helpers');
const { Appointment, Gallery } = require('../src/model');
const env = require('../src/config/env');
const { todayInSiteTz, addDays } = require('../src/validation/appointment.validation');

const DUMMY_ID = '000000000000000000000000';
const ISSUER = 'nhago-api';

let db;
let token;
let adminId;

beforeAll(async () => {
  db = await startTestDb();
  const admin = await createAdmin();
  adminId = admin.id;
  token = await getAdminToken();
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await Promise.all([Appointment.deleteMany({}), Gallery.deleteMany({})]);
  resetRateLimits();
});

/** Ngày hẹn tương lai hợp lệ (cách hôm nay 10 ngày, trong giới hạn 90 ngày). */
function futureDate(offsetDays = 10) {
  return addDays(todayInSiteTz(), offsetDays);
}

function appointmentBody(overrides = {}) {
  return {
    name: 'Khách Smoke 6.3',
    phone: '0999000063',
    service: 'Kiểm tra bảo mật',
    date: futureDate(),
    time: '09:00',
    ...overrides,
  };
}

describe('API quản trị khi chưa đăng nhập (không token)', () => {
  it('chặn 401 toàn bộ endpoint còn lại: đổi mật khẩu, upload, gallery, đặt lịch', async () => {
    const attempts = [
      {
        name: 'PUT /api/auth/password',
        send: () =>
          request(app)
            .put('/api/auth/password')
            .send({ currentPassword: 'MatKhauCu123', newPassword: 'MatKhauMoi456' }),
      },
      { name: 'POST /api/upload', send: () => request(app).post('/api/upload') },
      {
        name: 'GET /api/gallery?includeInactive=true',
        send: () => request(app).get('/api/gallery?includeInactive=true'),
      },
      {
        name: 'POST /api/gallery',
        send: () =>
          request(app)
            .post('/api/gallery')
            .send({ title: 'Ảnh thử', url: '/uploads/thu.jpg', category: 'khong-gian' }),
      },
      {
        name: 'PUT /api/gallery/:id',
        send: () => request(app).put(`/api/gallery/${DUMMY_ID}`).send({ title: 'Ảnh sửa' }),
      },
      {
        name: 'DELETE /api/gallery/:id',
        send: () => request(app).delete(`/api/gallery/${DUMMY_ID}`),
      },
      { name: 'GET /api/appointments', send: () => request(app).get('/api/appointments') },
      {
        name: 'PATCH /api/appointments/:id/status',
        send: () =>
          request(app).patch(`/api/appointments/${DUMMY_ID}/status`).send({ status: 'confirmed' }),
      },
    ];

    for (const attempt of attempts) {
      const res = await attempt.send();

      expect({ name: attempt.name, status: res.status }).toEqual({
        name: attempt.name,
        status: 401,
      });
      expect(res.headers['www-authenticate']).toBe('Bearer');
      expect(res.body).toEqual({
        success: false,
        error: { code: 'UNAUTHORIZED', message: expect.any(String) },
      });
    }

    expect(await Gallery.countDocuments()).toBe(0);
    expect(await Appointment.countDocuments()).toBe(0);
  });

  it('POST /api/upload không token không tạo file nào trong thư mục upload', async () => {
    const dir = env.upload.dir;
    const before = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];

    const res = await request(app).post('/api/upload').attach('image', Buffer.from('fake-png'), {
      filename: 'smoke63.png',
      contentType: 'image/png',
    });

    expect(res.status).toBe(401);
    const after = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
    expect(after).toEqual(before);
  });
});

describe('Token không hợp lệ', () => {
  it('token rác trả 401 Phiên đăng nhập không hợp lệ', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer khong-phai-jwt');

    expect(res.status).toBe(401);
    expect(res.headers['www-authenticate']).toBe('Bearer');
    expect(res.body).toEqual({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Phiên đăng nhập không hợp lệ' },
    });
  });

  it('token hết hạn trả 401 Phiên đăng nhập đã hết hạn', async () => {
    const expiredToken = jwt.sign({ role: 'admin', tv: 0 }, process.env.JWT_SECRET, {
      subject: adminId,
      expiresIn: -10,
      issuer: ISSUER,
    });

    const res = await request(app)
      .get('/api/appointments')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.headers['www-authenticate']).toBe('Bearer');
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
      },
    });
  });
});

describe('Đối chứng: token admin hợp lệ và API công khai', () => {
  it('token hợp lệ vẫn gọi được endpoint admin (không chặn nhầm)', async () => {
    const me = await withAuth(request(app).get('/api/auth/me'), token);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('admin@nhago.vn');

    const appointments = await withAuth(request(app).get('/api/appointments'), token);
    expect(appointments.status).toBe(200);
    expect(appointments.body.data).toEqual([]);

    const gallery = await withAuth(request(app).get('/api/gallery?includeInactive=true'), token);
    expect(gallery.status).toBe(200);
  });

  it('endpoint công khai vẫn trả 200 khi không có token', async () => {
    for (const url of ['/api/items', '/api/categories', '/api/gallery']) {
      const res = await request(app).get(url);
      expect({ url, status: res.status }).toEqual({ url, status: 200 });
      expect(res.body.success).toBe(true);
    }
  });
});

describe('Chống spam form đặt lịch', () => {
  it('honeypot website có giá trị: giả lập 201 nhưng không ghi CSDL', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .send(appointmentBody({ website: 'http://spam.example' }));

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^[0-9a-f]{24}$/);
    expect(res.body.data.status).toBe('pending');
    expect(await Appointment.countDocuments()).toBe(0);
  });

  it('5 lượt đầu 201, lượt thứ 6 bị 429 và chỉ lưu đúng 5 lịch', async () => {
    const times = ['09:00', '09:30', '10:00', '10:30', '11:00'];

    for (const [index, time] of times.entries()) {
      const res = await request(app)
        .post('/api/appointments')
        .send(appointmentBody({ time, name: `Khách Smoke 6.3 ${index + 1}` }));

      expect({ time, status: res.status }).toEqual({ time, status: 201 });
      expect(res.body.data.id).toMatch(/^[0-9a-f]{24}$/);
    }

    const blocked = await request(app)
      .post('/api/appointments')
      .send(appointmentBody({ time: '11:30' }));

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Bạn đã gửi yêu cầu đặt lịch quá nhiều lần. Vui lòng thử lại sau 10 phút.',
      },
    });
    expect(await Appointment.countDocuments()).toBe(5);
  });

  it('dữ liệu sai bị chặn 400 ngay cả khi gọi API trực tiếp', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .send(appointmentBody({ date: addDays(todayInSiteTz(), -1) }));

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([{ field: 'date', message: 'Ngày hẹn không được ở quá khứ.' }]),
    );
    expect(await Appointment.countDocuments()).toBe(0);
  });
});

// Test API bổ sung quản trị F06.2/F06.4/F06.5 (WBS 4.8) bằng Jest + Supertest.
// Dùng MongoDB trong bộ nhớ; không gửi mail thật.
const { describe, it, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');

const {
  app,
  request,
  Category,
  Item,
  Message,
  startTestDb,
  resetRateLimits,
  createAdmin,
  getAdminToken,
  withAuth,
} = require('./helpers');
const { Settings } = require('../src/model');

const DUMMY_ID = '000000000000000000000000';

let db;
let token;

beforeAll(async () => {
  db = await startTestDb();
  await createAdmin();
  token = await getAdminToken();
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await Promise.all([
    Message.deleteMany({}),
    Item.deleteMany({}),
    Category.deleteMany({}),
    Settings.deleteMany({}),
  ]);
  resetRateLimits();
});

function auth(testRequest) {
  return withAuth(testRequest, token);
}

function messageBody(overrides = {}) {
  return {
    name: 'Khách Test',
    phone: '0912345678',
    email: 'khach@example.com',
    content: 'Nội dung tin nhắn kiểm thử quản trị.',
    ...overrides,
  };
}

async function seedMessage(overrides = {}) {
  const message = await Message.create(messageBody(overrides));
  return message;
}

function validHours(overrides = {}) {
  return [1, 2, 3, 4, 5, 6, 7].map((day) => ({
    day,
    open: '07:00',
    close: '22:00',
    closed: false,
    ...(overrides[day] || {}),
  }));
}

function validSettings(overrides = {}) {
  return {
    businessName: 'Cà phê Nhà Gỗ Test',
    tagline: 'Cà phê rang tại quán mỗi ngày.',
    about: 'Nội dung giới thiệu cập nhật từ trang quản trị.',
    address: '45 phố thử nghiệm, Hà Nội',
    phone: '0905 123 456',
    email: 'xinchao@nhago.test',
    zalo: 'https://zalo.me/0905123456',
    openingHours: validHours({ 7: { closed: true } }),
    mapUrl: 'https://maps.google.com/?q=45+pho+thu+nghiem',
    socialLinks: {
      facebook: 'https://facebook.com/nhago.test',
      instagram: 'https://instagram.com/nhago.test',
    },
    logo: '/uploads/logo-nha-go.png',
    ...overrides,
  };
}

const PUBLIC_SETTINGS_FIELDS = [
  'businessName',
  'tagline',
  'about',
  'address',
  'phone',
  'email',
  'zalo',
  'openingHours',
  'mapUrl',
  'socialLinks',
  'logo',
];
const HIDDEN_SETTINGS_FIELDS = ['key', 'createdAt', 'updatedAt', 'id', '_id', '__v'];

function expectPublicSettingsShape(data) {
  expect(Object.keys(data).sort()).toEqual([...PUBLIC_SETTINGS_FIELDS].sort());
  for (const hidden of HIDDEN_SETTINGS_FIELDS) {
    expect(data).not.toHaveProperty(hidden);
  }
}

describe('phân quyền API quản trị bổ sung', () => {
  it('các endpoint tin nhắn, tổng quan và PUT settings đều trả 401 khi chưa đăng nhập', async () => {
    const attempts = [
      {
        name: 'GET /api/messages',
        send: () => request(app).get('/api/messages'),
      },
      {
        name: 'GET /api/messages/:id',
        send: () => request(app).get(`/api/messages/${DUMMY_ID}`),
      },
      {
        name: 'PATCH /api/messages/:id/read',
        send: () => request(app).patch(`/api/messages/${DUMMY_ID}/read`),
      },
      {
        name: 'DELETE /api/messages/:id',
        send: () => request(app).delete(`/api/messages/${DUMMY_ID}`),
      },
      {
        name: 'GET /api/dashboard',
        send: () => request(app).get('/api/dashboard'),
      },
      {
        name: 'PUT /api/settings',
        send: () => request(app).put('/api/settings').send({ businessName: 'Không có quyền' }),
      },
    ];

    for (const attempt of attempts) {
      const res = await attempt.send();
      expect({ name: attempt.name, status: res.status }).toEqual({
        name: attempt.name,
        status: 401,
      });
      expect(res.headers['www-authenticate']).toBe('Bearer');
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    }

    expect(await Settings.countDocuments()).toBe(0);
  });
});

describe('quản lý tin nhắn /api/messages (F06.4)', () => {
  it('danh sách mới nhất trước, phân trang, lọc isRead và đếm tổng chưa đọc', async () => {
    const first = await seedMessage({
      name: 'Khách 1',
      content: 'Tin nhắn thứ nhất kiểm thử.',
      isRead: true,
    });
    const second = await seedMessage({
      name: 'Khách 2',
      content: 'Tin nhắn thứ hai kiểm thử.',
    });
    const third = await seedMessage({
      name: 'Khách 3',
      content: 'Tin nhắn thứ ba kiểm thử.',
    });

    const all = await auth(request(app).get('/api/messages'));
    expect(all.status).toBe(200);
    expect(all.body.data).toMatchObject({
      total: 3,
      unread: 2,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
    expect(all.body.data.items.map((item) => item.id)).toEqual([third.id, second.id, first.id]);
    // Không lộ trường nội bộ chống spam.
    for (const item of all.body.data.items) {
      expect(item).not.toHaveProperty('ipHash');
      expect(item).not.toHaveProperty('userAgent');
      expect(item).not.toHaveProperty('_id');
    }

    const page1 = await auth(request(app).get('/api/messages?page=1&limit=2'));
    expect(page1.body.data).toMatchObject({ total: 3, page: 1, limit: 2, totalPages: 2 });
    expect(page1.body.data.items).toHaveLength(2);

    const page2 = await auth(request(app).get('/api/messages?page=2&limit=2'));
    expect(page2.body.data.items).toHaveLength(1);
    expect(page2.body.data.items[0].id).toBe(first.id);

    const unread = await auth(request(app).get('/api/messages?isRead=false'));
    expect(unread.body.data.items.map((item) => item.id)).toEqual([third.id, second.id]);
    expect(unread.body.data).toMatchObject({ total: 2, unread: 2 });

    const read = await auth(request(app).get('/api/messages?isRead=true'));
    expect(read.body.data.items.map((item) => item.id)).toEqual([first.id]);
    expect(read.body.data).toMatchObject({ total: 1, unread: 2 });
  });

  it('từ chối query/hợp lệ sai kiểu và id sai định dạng bằng 400 tiếng Việt', async () => {
    const badQuery = await auth(request(app).get('/api/messages?isRead=maybe&limit=500'));
    expect(badQuery.status).toBe(400);
    expect(badQuery.body.error.code).toBe('VALIDATION_ERROR');
    expect(badQuery.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'limit' }),
        expect.objectContaining({ field: 'isRead' }),
      ]),
    );

    const badId = await auth(request(app).get('/api/messages/khong-phai-id'));
    expect(badId.status).toBe(400);
    expect(badId.body.error.details[0].field).toBe('id');
  });

  it('xem chi tiết, đánh dấu đã đọc (idempotent), xoá hẳn và trả 404 khi không còn', async () => {
    const message = await seedMessage();

    const detail = await auth(request(app).get(`/api/messages/${message.id}`));
    expect(detail.status).toBe(200);
    expect(detail.body.data).toMatchObject({
      id: message.id,
      name: 'Khách Test',
      phone: '0912345678',
      email: 'khach@example.com',
      isRead: false,
    });

    const marked = await auth(request(app).patch(`/api/messages/${message.id}/read`));
    expect(marked.status).toBe(200);
    expect(marked.body.data.isRead).toBe(true);

    const markedAgain = await auth(request(app).patch(`/api/messages/${message.id}/read`));
    expect(markedAgain.status).toBe(200);
    expect(markedAgain.body.data.isRead).toBe(true);

    const unreadAfter = await auth(request(app).get('/api/messages?isRead=false'));
    expect(unreadAfter.body.data).toMatchObject({ total: 0, unread: 0 });

    const removed = await auth(request(app).delete(`/api/messages/${message.id}`));
    expect(removed.status).toBe(200);
    expect(removed.body.data.id).toBe(message.id);
    expect(await Message.countDocuments()).toBe(0);

    const missingDetail = await auth(request(app).get(`/api/messages/${message.id}`));
    expect(missingDetail.status).toBe(404);
    expect(missingDetail.body.error).toMatchObject({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tin nhắn',
    });

    const missingRead = await auth(request(app).patch(`/api/messages/${message.id}/read`));
    expect(missingRead.status).toBe(404);

    const missingDelete = await auth(request(app).delete(`/api/messages/${message.id}`));
    expect(missingDelete.status).toBe(404);
  });
});

describe('tổng quan quản trị /api/dashboard (F06.2)', () => {
  it('trả số món, số nhóm, số tin chưa đọc và 5 tin mới nhất không lộ trường nội bộ', async () => {
    const category = await Category.create({ name: 'Cà phê', order: 1 });
    await Item.create([
      { name: 'Cà phê đen', price: 20000, category: category.id },
      { name: 'Cà phê sữa', price: 25000, category: category.id },
    ]);

    const created = [];
    for (let index = 1; index <= 6; index += 1) {
      created.push(
        await seedMessage({
          name: `Khách ${index}`,
          content: `Tin nhắn tổng quan số ${index}.`,
          isRead: index === 1,
        }),
      );
    }

    const res = await auth(request(app).get('/api/dashboard'));
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      items: 2,
      categories: 1,
      unreadMessages: 5,
    });
    expect(res.body.data.latestMessages).toHaveLength(5);
    expect(res.body.data.latestMessages.map((item) => item.id)).toEqual(
      created
        .slice(1)
        .reverse()
        .map((item) => item.id),
    );
    for (const item of res.body.data.latestMessages) {
      expect(item).not.toHaveProperty('ipHash');
      expect(item).not.toHaveProperty('userAgent');
    }
  });
});

describe('cài đặt cơ sở /api/settings (F06.5)', () => {
  it('GET công khai chỉ trả trường khách dùng, không lộ metadata nội bộ', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expectPublicSettingsShape(res.body.data);
    expect(res.body.data).toMatchObject({
      businessName: 'Cơ sở kinh doanh',
      openingHours: expect.any(Array),
    });
    expect(res.body.data.openingHours).toHaveLength(7);
    expect(res.body.data.openingHours[0]).not.toHaveProperty('_id');
    expect(await Settings.countDocuments()).toBe(1);
  });

  it('PUT cập nhật đầy đủ, GET công khai thấy ngay, chỉ có một bản ghi main', async () => {
    const payload = validSettings();
    const updated = await auth(request(app).put('/api/settings')).send(payload);
    expect(updated.status).toBe(200);
    expectPublicSettingsShape(updated.body.data);
    expect(updated.body.data).toMatchObject({
      businessName: payload.businessName,
      tagline: payload.tagline,
      about: payload.about,
      address: payload.address,
      phone: payload.phone,
      email: payload.email,
      zalo: payload.zalo,
      mapUrl: payload.mapUrl,
      logo: payload.logo,
      socialLinks: payload.socialLinks,
    });
    expect(updated.body.data.openingHours).toHaveLength(7);
    expect(updated.body.data.openingHours[6]).toMatchObject({ day: 7, closed: true });

    const publicRes = await request(app).get('/api/settings');
    expectPublicSettingsShape(publicRes.body.data);
    expect(publicRes.body.data).toMatchObject(payload);
    expect(await Settings.countDocuments()).toBe(1);

    const partial = await auth(request(app).put('/api/settings')).send({
      tagline: 'Khẩu hiệu mới',
    });
    expect(partial.status).toBe(200);
    expectPublicSettingsShape(partial.body.data);
    expect(partial.body.data).toMatchObject({
      businessName: payload.businessName,
      tagline: 'Khẩu hiệu mới',
      address: payload.address,
    });
    expect(await Settings.countDocuments()).toBe(1);
  });

  it('logo chỉ nhận /uploads/ hợp lệ hoặc URL http(s); chặn //, .., javascript:, data:', async () => {
    const validLogos = [
      '',
      '/uploads/logo.png',
      '/uploads/image-1797603717078-d1baa1f106b0.png',
      'https://cdn.example.com/logo.png',
      'http://localhost:5000/uploads/logo.webp',
    ];
    for (const logo of validLogos) {
      const res = await auth(request(app).put('/api/settings')).send({ logo });
      expect(res.status).toBe(200);
      expect(res.body.data.logo).toBe(logo);
    }

    const invalidLogos = [
      'javascript:alert(1)',
      'data:image/png;base64,abc',
      '//evil.example/logo.png',
      '/uploads/../secret.png',
      '/uploads/a/../b.png',
      '/uploads//evil.png',
      '/uploads/a/b.png',
      '/uploads/%2e%2e/secret.png',
      '/uploads/a\\b.png',
      '/logo.png',
      'ftp://example.com/logo.png',
    ];
    for (const logo of invalidLogos) {
      const res = await auth(request(app).put('/api/settings')).send({ logo });
      expect({ logo, status: res.status }).toEqual({ logo, status: 400 });
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.map((detail) => detail.field)).toContain('logo');
    }

    const current = await Settings.findOne({ key: 'main' });
    expect(current.logo).toBe('http://localhost:5000/uploads/logo.webp');
    expect(await Settings.countDocuments()).toBe(1);
  });

  it('dữ liệu sai trả 400 kèm lỗi tiếng Việt và không ghi đè cài đặt hiện tại', async () => {
    const saved = await auth(request(app).put('/api/settings')).send(validSettings());
    expect(saved.status).toBe(200);

    const invalidCases = [
      { body: { businessName: '' }, field: 'businessName' },
      { body: { phone: '123' }, field: 'phone' },
      { body: { email: 'sai-email' }, field: 'email' },
      { body: { zalo: 'javascript:alert(1)' }, field: 'zalo' },
      { body: { mapUrl: 'ftp://maps.example' }, field: 'mapUrl' },
      { body: { logo: 'data:image/png;base64,abc' }, field: 'logo' },
      { body: { logo: 'javascript:alert(1)' }, field: 'logo' },
      { body: { logo: '//evil.example/logo.png' }, field: 'logo' },
      { body: { logo: '/uploads/../secret.png' }, field: 'logo' },
      { body: { logo: '/uploads//evil.png' }, field: 'logo' },
      {
        body: { socialLinks: { facebook: 'javascript:alert(1)' } },
        field: 'socialLinks.facebook',
      },
      { body: { openingHours: validHours().slice(0, 6) }, field: 'openingHours' },
      {
        body: { openingHours: validHours({ 1: { open: '22:00', close: '07:00' } }) },
        field: 'openingHours.0.close',
      },
      { body: {}, field: 'body' },
    ];

    for (const testCase of invalidCases) {
      const res = await auth(request(app).put('/api/settings')).send(testCase.body);
      expect({ field: testCase.field, status: res.status }).toEqual({
        field: testCase.field,
        status: 400,
      });
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.map((detail) => detail.field)).toContain(testCase.field);
      expect(res.body.error.details.every((detail) => typeof detail.message === 'string')).toBe(
        true,
      );
    }

    const current = await Settings.findOne({ key: 'main' });
    expect(current.businessName).toBe('Cà phê Nhà Gỗ Test');
    expect(current.zalo).toBe('https://zalo.me/0905123456');
    expect(await Settings.countDocuments()).toBe(1);
  });
});

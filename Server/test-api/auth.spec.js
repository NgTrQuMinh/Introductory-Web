// Test API xác thực bằng Jest + Supertest (WBS 6.1): đăng nhập thật với bcrypt + JWT + MongoDB trong bộ nhớ.
const { describe, it, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');

const {
  app,
  request,
  User,
  ADMIN,
  startTestDb,
  resetRateLimits,
  createAdmin,
  getAdminToken,
} = require('./helpers');

let db;
let adminSnapshot;

beforeAll(async () => {
  db = await startTestDb();

  // Băm mật khẩu một lần, các test sau chèn lại đúng bản ghi này để không tốn bcrypt mỗi lần.
  const admin = await createAdmin();
  adminSnapshot = admin.toObject();
  delete adminSnapshot.createdAt;
  delete adminSnapshot.updatedAt;
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await db.clear();
  resetRateLimits();
  await User.create(adminSnapshot);
});

describe('POST /api/auth/login', () => {
  it('đăng nhập đúng email + mật khẩu trả JWT 7 ngày và thông tin admin (không lộ mật khẩu)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email.toUpperCase(), password: ADMIN.password });

    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toEqual(expect.any(String));
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
    expect(res.body.data.tokenExpiresIn).toBe('7d');
    expect(res.body.data.user).toEqual({
      id: expect.any(String),
      email: ADMIN.email,
      name: ADMIN.name,
      role: 'admin',
      lastLoginAt: expect.any(String),
    });
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.tokenVersion).toBeUndefined();
    expect(res.body.data.user.loginAttempts).toBeUndefined();
    expect(JSON.stringify(res.body).includes(ADMIN.password)).toBe(false);

    // Đăng nhập thành công cập nhật lastLoginAt và reset bộ đếm sai trong CSDL thật.
    const saved = await User.findById(res.body.data.user.id).select(
      '+loginAttempts +lockedUntil +tokenVersion',
    );
    expect(saved.lastLoginAt).toBeInstanceOf(Date);
    expect(saved.loginAttempts).toBe(0);
    expect(saved.lockedUntil).toBeNull();
  });

  it('sai mật khẩu trả 401 với thông báo chung và tăng loginAttempts', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: 'SaiMatKhau123' });

    expect(res.status).toBe(401);
    expect(res.headers['www-authenticate']).toBe('Bearer');
    expect(res.body).toEqual({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Email hoặc mật khẩu không đúng' },
    });

    const saved = await User.findById(adminSnapshot._id).select('+loginAttempts');
    expect(saved.loginAttempts).toBe(1);
  });

  it('email không tồn tại cũng trả 401 cùng thông báo (không cho dò tài khoản)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'khong-ton-tai@nhago.vn', password: ADMIN.password });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
    expect(res.body.error.message).toBe('Email hoặc mật khẩu không đúng');
  });

  it('email sai định dạng hoặc thiếu mật khẩu bị zod chặn 400 kèm details tiếng Việt', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'khong-phai-email', password: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toBe('Dữ liệu không hợp lệ');

    const fields = Object.fromEntries(
      res.body.error.details.map((item) => [item.field, item.message]),
    );
    expect(fields.email).toBe('Email không hợp lệ');
    expect(fields.password).toBe('Mật khẩu là bắt buộc');
  });

  it('sai 5 lần liên tiếp thì khoá tài khoản 15 phút, đúng mật khẩu vẫn bị 429', async () => {
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: ADMIN.email, password: 'SaiMatKhau123' });
      expect(res.status).toBe(401);
    }

    const fifth = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: 'SaiMatKhau123' });
    expect(fifth.status).toBe(429);
    expect(fifth.body.error.code).toBe('TOO_MANY_REQUESTS');
    expect(fifth.body.error.message).toMatch(/Tài khoản tạm khoá/);

    const whileLocked = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password });
    expect(whileLocked.status).toBe(429);
    expect(whileLocked.body.error.message).toMatch(/Tài khoản tạm khoá/);

    const saved = await User.findById(adminSnapshot._id).select('+loginAttempts +lockedUntil');
    expect(saved.lockedUntil).toBeInstanceOf(Date);
    expect(saved.lockedUntil.getTime()).toBeGreaterThan(Date.now());
  });
});

describe('GET /api/auth/me', () => {
  it('token lấy từ đăng nhập gọi được /me và trả đúng admin', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password })
      .expect(200);

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      id: login.body.data.user.id,
      email: ADMIN.email,
      name: ADMIN.name,
      role: 'admin',
      lastLoginAt: expect.any(String),
    });
  });

  it('không có token hoặc token rác đều trả 401 UNAUTHORIZED', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);
    expect(noToken.headers['www-authenticate']).toBe('Bearer');
    expect(noToken.body.error).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Cần đăng nhập để thực hiện thao tác này',
    });

    const badToken = await request(app).get('/api/auth/me').set('Authorization', 'Bearer rac');
    expect(badToken.status).toBe(401);
    expect(badToken.body.error.code).toBe('UNAUTHORIZED');
    expect(badToken.body.error.message).toBe('Phiên đăng nhập không hợp lệ');
  });
});

describe('PUT /api/auth/password', () => {
  const NEW_PASSWORD = 'MatKhauMoi@2026';

  function putPassword(token, body) {
    return request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  }

  it('sai mật khẩu hiện tại trả 400 gắn lỗi currentPassword và giữ mật khẩu cũ', async () => {
    const token = await getAdminToken();
    const res = await putPassword(token, {
      currentPassword: 'SaiMatKhau123',
      newPassword: NEW_PASSWORD,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual([
      { field: 'currentPassword', message: 'Mật khẩu hiện tại không đúng' },
    ]);

    const stillOld = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password });
    expect(stillOld.status).toBe(200);
  });

  it('chặn mật khẩu mới quá ngắn hoặc trùng mật khẩu hiện tại kèm lỗi newPassword', async () => {
    const token = await getAdminToken();

    const tooShort = await putPassword(token, {
      currentPassword: ADMIN.password,
      newPassword: '123',
    });
    expect(tooShort.status).toBe(400);
    expect(tooShort.body.error.details).toEqual([
      { field: 'newPassword', message: 'Mật khẩu mới cần ít nhất 8 ký tự' },
    ]);

    const same = await putPassword(token, {
      currentPassword: ADMIN.password,
      newPassword: ADMIN.password,
    });
    expect(same.status).toBe(400);
    expect(same.body.error.details).toEqual([
      { field: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại' },
    ]);
  });

  it('đổi thành công trả token mới, thu hồi token cũ và đăng nhập bằng mật khẩu mới', async () => {
    const oldToken = await getAdminToken();
    const res = await putPassword(oldToken, {
      currentPassword: ADMIN.password,
      newPassword: NEW_PASSWORD,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
    expect(res.body.data.token).not.toBe(oldToken);
    expect(res.body.data.tokenExpiresIn).toBe('7d');
    expect(res.body.data.user).toEqual({
      id: expect.any(String),
      email: ADMIN.email,
      name: ADMIN.name,
      role: 'admin',
      lastLoginAt: expect.any(String),
    });
    expect(JSON.stringify(res.body).includes(ADMIN.password)).toBe(false);
    expect(JSON.stringify(res.body).includes(NEW_PASSWORD)).toBe(false);

    const newToken = res.body.data.token;

    // Token cũ bị thu hồi (tokenVersion tăng), token mới vẫn dùng được.
    const oldMe = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${oldToken}`);
    expect(oldMe.status).toBe(401);
    expect(oldMe.body.error.code).toBe('UNAUTHORIZED');

    const newMe = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${newToken}`);
    expect(newMe.status).toBe(200);
    expect(newMe.body.data.email).toBe(ADMIN.email);

    // Mật khẩu cũ không đăng nhập được; mật khẩu mới đăng nhập được.
    const withOld = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password });
    expect(withOld.status).toBe(401);

    const withNew = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: NEW_PASSWORD });
    expect(withNew.status).toBe(200);
    expect(withNew.body.data.token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);

    // CSDL lưu mật khẩu mới đã băm và tăng tokenVersion.
    const saved = await User.findById(adminSnapshot._id).select('+passwordHash +tokenVersion');
    expect(saved.tokenVersion).toBe(1);
    expect(saved.passwordHash).not.toContain(NEW_PASSWORD);
    expect(await saved.verifyPassword(NEW_PASSWORD)).toBe(true);
    expect(await saved.verifyPassword(ADMIN.password)).toBe(false);
  });
});

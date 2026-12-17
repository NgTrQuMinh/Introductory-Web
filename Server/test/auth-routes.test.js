// Kiểm thử HTTP thật: các API quản trị phải bị chặn 401 khi chưa đăng nhập.
// Không cần MongoDB — mọi request dưới đây dừng ở middleware xác thực.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after } = require('node:test');

const app = require('../src/app');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

async function call(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return {
    status: response.status,
    headers: response.headers,
    body: await response.json(),
  };
}

const ITEM_ID = '652f1f77bcf86cd799439011';

describe('chặn API quản trị khi chưa đăng nhập', () => {
  const protectedRoutes = [
    ['POST', '/api/items', { name: 'X', price: 1, category: ITEM_ID }],
    ['PUT', `/api/items/${ITEM_ID}`, { price: 2 }],
    ['DELETE', `/api/items/${ITEM_ID}`, undefined],
    ['POST', '/api/upload', undefined],
    ['POST', '/api/gallery', { imageUrl: '/uploads/a.png' }],
    ['PUT', `/api/gallery/${ITEM_ID}`, { caption: 'Ảnh quán' }],
    ['DELETE', `/api/gallery/${ITEM_ID}`, undefined],
    ['GET', '/api/gallery?includeInactive=true', undefined],
    ['GET', '/api/appointments', undefined],
    ['PATCH', `/api/appointments/${ITEM_ID}/status`, { status: 'confirmed' }],
    ['POST', '/api/categories', { name: 'Trà' }],
    ['PUT', `/api/categories/${ITEM_ID}`, { name: 'Trà' }],
    ['DELETE', `/api/categories/${ITEM_ID}`, undefined],
    ['GET', '/api/auth/me', undefined],
    ['PUT', '/api/auth/password', { currentPassword: 'a', newPassword: 'bbbbbbbb' }],
    ['GET', '/api/items?includeInactive=true', undefined],
    ['GET', '/api/categories?includeInactive=true', undefined],
  ];

  for (const [method, path, body] of protectedRoutes) {
    it(`${method} ${path} → 401`, async () => {
      const res = await call(path, { method, body });
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'UNAUTHORIZED');
      assert.equal(res.headers.get('www-authenticate'), 'Bearer');
    });
  }

  it('token rác cũng bị chặn 401', async () => {
    const res = await call('/api/items', {
      method: 'POST',
      body: { name: 'X', price: 1, category: ITEM_ID },
      token: 'khong-phai-jwt',
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
  });

  it('includeInactive sai định dạng bị zod chặn 400 kèm details', async () => {
    const res = await call('/api/items?includeInactive=yes');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details[0].field, 'includeInactive');
  });

  it('đăng nhập thiếu mật khẩu bị zod chặn 400', async () => {
    const res = await call('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@nhago.vn' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details[0].field, 'password');
  });

  it('đăng nhập sai email bị zod chặn 400', async () => {
    const res = await call('/api/auth/login', {
      method: 'POST',
      body: { email: 'khong-phai-email', password: 'abc12345' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.details[0].field, 'email');
  });
});

describe('điểm vào API', () => {
  it('GET /api/health vẫn công khai', async () => {
    const res = await call('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('GET /api/ liệt kê endpoint auth và ghi chú cần đăng nhập', async () => {
    const res = await call('/api/');
    assert.equal(res.status, 200);
    const endpoints = res.body.data.endpoints;
    assert.ok(endpoints.includes('POST /api/auth/login'));
    assert.ok(endpoints.includes('GET /api/auth/me (cần đăng nhập)'));
    assert.ok(endpoints.includes('POST /api/items (cần đăng nhập)'));
    assert.ok(endpoints.includes('POST /api/upload (cần đăng nhập)'));
    assert.ok(endpoints.includes('GET /api/gallery'));
    assert.ok(endpoints.includes('POST /api/gallery (cần đăng nhập)'));
    assert.ok(endpoints.includes('POST /api/appointments'));
    assert.ok(endpoints.includes('GET /api/appointments (cần đăng nhập)'));
    assert.ok(endpoints.includes('PATCH /api/appointments/:id/status (cần đăng nhập)'));
  });
});

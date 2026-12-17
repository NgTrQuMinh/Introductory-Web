// Kiểm thử thư viện ảnh (WBS 5.4) — validation zod + HTTP thật, không cần MongoDB.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after, beforeEach } = require('node:test');

const app = require('../src/app');
const { Gallery, User } = require('../src/model');
const { signToken } = require('../src/utils/token');
const {
  galleryCreateSchema,
  galleryUpdateSchema,
  galleryListQuerySchema,
} = require('../src/validation/gallery.validation');

const USER_ID = '652f1f77bcf86cd799439011';
const PHOTO_ID = '653f1f77bcf86cd799439022';

let server;
let baseUrl;
let token;

const originalUserFindById = User.findById;
const originalGallery = {
  find: Gallery.find,
  findById: Gallery.findById,
  create: Gallery.create,
};

function messages(schema, input) {
  const result = schema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

function photoDoc(overrides = {}) {
  return {
    _id: PHOTO_ID,
    imageUrl: '/uploads/image-1.png',
    caption: 'Góc quán buổi sáng',
    order: 0,
    isActive: true,
    saveCalls: 0,
    async save() {
      this.saveCalls += 1;
      return this;
    },
    ...overrides,
  };
}

before(async () => {
  User.findById = () => ({
    select: async () => ({ _id: USER_ID, role: 'admin', tokenVersion: 0 }),
  });
  token = signToken({ id: USER_ID, role: 'admin', tokenVersion: 0 });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findById = originalUserFindById;
  Object.assign(Gallery, originalGallery);
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  Object.assign(Gallery, originalGallery);
});

async function call(path, { method = 'GET', body, authToken = token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (authToken) headers.authorization = `Bearer ${authToken}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return { status: response.status, body: await response.json() };
}

describe('gallery validation', () => {
  it('nhận ảnh hợp lệ và trim chú thích', () => {
    const result = galleryCreateSchema.safeParse({
      imageUrl: '  /uploads/anh-1.png  ',
      caption: '  Góc quán buổi sáng  ',
      order: '2',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.imageUrl, '/uploads/anh-1.png');
    assert.equal(result.data.caption, 'Góc quán buổi sáng');
    assert.equal(result.data.order, 2);
    assert.equal('hacker' in result.data, false);
  });

  it('nhận URL http(s), chặn đường dẫn tương đối lạ và javascript:', () => {
    assert.equal(
      galleryCreateSchema.safeParse({ imageUrl: 'https://cdn.vi-du.vn/anh.webp' }).success,
      true,
    );

    for (const imageUrl of [
      '',
      'uploads/anh.png',
      'javascript:alert(1)',
      'data:image/png;base64,AA',
    ]) {
      const issues = messages(galleryCreateSchema, { imageUrl });
      assert.ok(issues.length > 0, `phải chặn: ${imageUrl}`);
    }
  });

  it('bắt buộc ảnh và chặn chú thích/thứ tự vượt giới hạn', () => {
    assert.ok(messages(galleryCreateSchema, {}).includes('Đường dẫn ảnh là bắt buộc'));
    assert.ok(
      messages(galleryCreateSchema, { imageUrl: '/a.png', caption: 'x'.repeat(201) }).includes(
        'Chú thích tối đa 200 ký tự',
      ),
    );
    assert.ok(
      messages(galleryCreateSchema, { imageUrl: '/a.png', order: -1 }).includes(
        'Thứ tự không được âm',
      ),
    );
    assert.ok(
      messages(galleryCreateSchema, { imageUrl: '/a.png', isActive: 'có' }).includes(
        'isActive phải là true hoặc false',
      ),
    );
  });

  it('update rỗng bị chặn, update một trường thì được', () => {
    assert.ok(messages(galleryUpdateSchema, {}).includes('Cần ít nhất một trường để cập nhật'));
    assert.equal(galleryUpdateSchema.safeParse({ isActive: false }).success, true);
    assert.equal(galleryUpdateSchema.safeParse({ caption: 'Đổi chú thích' }).success, true);
  });

  it('query includeInactive mặc định false', () => {
    assert.equal(galleryListQuerySchema.parse({}).includeInactive, false);
    assert.equal(galleryListQuerySchema.parse({ includeInactive: 'true' }).includeInactive, true);
    assert.ok(messages(galleryListQuerySchema, { includeInactive: 'yes' }).length > 0);
  });
});

describe('GET /api/gallery', () => {
  it('khách xem ảnh công khai: chỉ lọc ảnh đang hiện, sắp theo thứ tự', async () => {
    let seenFilter = null;
    let seenSort = null;
    Gallery.find = (filter) => ({
      async sort(sort) {
        seenFilter = filter;
        seenSort = sort;
        return [
          { id: 'a1', imageUrl: '/uploads/a.png', caption: 'A', order: 0, isActive: true },
          { id: 'a2', imageUrl: '/uploads/b.png', caption: 'B', order: 1, isActive: true },
        ];
      },
    });

    const res = await call('/api/gallery', { authToken: null });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 2);
    assert.deepEqual(seenFilter, { isActive: true });
    assert.deepEqual(seenSort, { order: 1, createdAt: 1 });
  });

  it('admin xem cả ảnh đã ẩn khi includeInactive=true', async () => {
    let seenFilter = null;
    Gallery.find = (filter) => ({
      async sort() {
        seenFilter = filter;
        return [{ id: 'a1', imageUrl: '/uploads/a.png', isActive: false }];
      },
    });

    const res = await call('/api/gallery?includeInactive=true');

    assert.equal(res.status, 200);
    assert.deepEqual(seenFilter, {});
    assert.equal(res.body.data[0].isActive, false);
  });

  it('includeInactive=true không có token thì 401', async () => {
    const res = await call('/api/gallery?includeInactive=true', { authToken: null });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
  });
});

describe('POST /api/gallery', () => {
  it('admin thêm ảnh: 201, bỏ trường lạ trước khi lưu', async () => {
    let saved = null;
    Gallery.create = async (data) => {
      saved = data;
      return { id: PHOTO_ID, ...data, isActive: data.isActive ?? true };
    };

    const res = await call('/api/gallery', {
      method: 'POST',
      body: {
        imageUrl: ' /uploads/anh-moi.webp ',
        caption: ' Cây cối trước quán ',
        order: 3,
        isAdmin: true,
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.imageUrl, '/uploads/anh-moi.webp');
    assert.deepEqual(saved, {
      imageUrl: '/uploads/anh-moi.webp',
      caption: 'Cây cối trước quán',
      order: 3,
    });
  });

  it('thiếu ảnh hoặc ảnh javascript: bị zod chặn 400 kèm details', async () => {
    const missing = await call('/api/gallery', { method: 'POST', body: {} });
    assert.equal(missing.status, 400);
    assert.equal(missing.body.error.code, 'VALIDATION_ERROR');
    assert.equal(missing.body.error.details[0].field, 'imageUrl');

    const bad = await call('/api/gallery', {
      method: 'POST',
      body: { imageUrl: 'javascript:alert(1)' },
    });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.details[0].field, 'imageUrl');
  });

  it('chưa đăng nhập: 401', async () => {
    const res = await call('/api/gallery', {
      method: 'POST',
      authToken: null,
      body: { imageUrl: '/uploads/a.png' },
    });
    assert.equal(res.status, 401);
  });
});

describe('PUT /api/gallery/:id', () => {
  it('sửa chú thích/thứ tự và bật lại ảnh đã ẩn', async () => {
    const photo = photoDoc({ isActive: false });
    Gallery.findById = async (id) => (id === PHOTO_ID ? photo : null);

    const res = await call(`/api/gallery/${PHOTO_ID}`, {
      method: 'PUT',
      body: { caption: 'Chú thích mới', order: 1, isActive: true },
    });

    assert.equal(res.status, 200);
    assert.equal(photo.caption, 'Chú thích mới');
    assert.equal(photo.order, 1);
    assert.equal(photo.isActive, true);
    assert.equal(photo.saveCalls, 1);
  });

  it('id sai định dạng: 400', async () => {
    const res = await call('/api/gallery/khong-phai-id', {
      method: 'PUT',
      body: { caption: 'x' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  it('không tìm thấy ảnh: 404', async () => {
    Gallery.findById = async () => null;
    const res = await call(`/api/gallery/${PHOTO_ID}`, {
      method: 'PUT',
      body: { caption: 'x' },
    });
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });

  it('body rỗng: 400', async () => {
    const res = await call(`/api/gallery/${PHOTO_ID}`, { method: 'PUT', body: {} });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });
});

describe('DELETE /api/gallery/:id', () => {
  it('xoá mềm: ẩn ảnh (isActive=false) và lưu lại', async () => {
    const photo = photoDoc();
    Gallery.findById = async (id) => (id === PHOTO_ID ? photo : null);

    const res = await call(`/api/gallery/${PHOTO_ID}`, { method: 'DELETE' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.isActive, false);
    assert.equal(photo.isActive, false);
    assert.equal(photo.saveCalls, 1);
  });

  it('không tìm thấy ảnh: 404', async () => {
    Gallery.findById = async () => null;
    const res = await call(`/api/gallery/${PHOTO_ID}`, { method: 'DELETE' });
    assert.equal(res.status, 404);
  });
});

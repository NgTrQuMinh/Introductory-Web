// Test API CRUD nhóm món + món bằng Jest + Supertest (WBS 6.1).
// Dùng MongoDB trong bộ nhớ nên kiểm được schema, index unique, populate, xoá mềm thật.
const { describe, it, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');

const {
  app,
  request,
  Category,
  Item,
  startTestDb,
  resetRateLimits,
  createAdmin,
  getAdminToken,
  withAuth,
} = require('./helpers');

let db;
let token;

beforeAll(async () => {
  db = await startTestDb();
  await createAdmin();
  // Lấy token qua API đăng nhập thật.
  token = await getAdminToken();
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await Promise.all([Category.deleteMany({}), Item.deleteMany({})]);
  resetRateLimits();
});

function auth(testRequest) {
  return withAuth(testRequest, token);
}

async function createCategory(body = { name: 'Trà trái cây', order: 1 }) {
  const res = await auth(request(app).post('/api/categories')).send(body);
  expect(res.status).toBe(201);
  return res.body.data;
}

async function createItem(categoryId, body = {}) {
  const res = await auth(request(app).post('/api/items')).send({
    name: 'Cà phê sữa đá',
    price: 25000,
    category: categoryId,
    description: 'Cà phê phin sữa đặc',
    ...body,
  });
  expect(res.status).toBe(201);
  return res.body.data;
}

describe('phân quyền API ghi', () => {
  it('chưa đăng nhập bị chặn 401 khi thêm/sửa/xoá nhóm và món', async () => {
    const category = await createCategory();
    const item = await createItem(category.id);

    const attempts = [
      request(app).post('/api/categories').send({ name: 'Trà mới' }),
      request(app).put(`/api/categories/${category.id}`).send({ name: 'Trà sửa' }),
      request(app).delete(`/api/categories/${category.id}`),
      request(app)
        .post('/api/items')
        .send({ name: 'Trà đào', price: 30000, category: category.id }),
      request(app).put(`/api/items/${item.id}`).send({ price: 28000 }),
      request(app).delete(`/api/items/${item.id}`),
    ];

    for (const resPromise of attempts) {
      const res = await resPromise;
      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Cần đăng nhập để thực hiện thao tác này' },
      });
      expect(res.headers['www-authenticate']).toBe('Bearer');
    }

    // Xem cả mục đã ẩn cũng cần đăng nhập, nhưng thông báo riêng cho ngữ cảnh danh sách.
    const inactive = await request(app).get('/api/categories?includeInactive=true');
    expect(inactive.status).toBe(401);
    expect(inactive.body).toEqual({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Cần đăng nhập để xem cả mục đã ẩn' },
    });
    expect(inactive.headers['www-authenticate']).toBe('Bearer');
  });
});

describe('CRUD nhóm món /api/categories', () => {
  it('tạo mới (tự sinh slug), xem công khai, sửa giữ slug, xoá mềm và xem lại bằng includeInactive', async () => {
    const created = await createCategory({ name: 'Trà trái cây', order: 1 });
    expect(created).toMatchObject({
      id: expect.stringMatching(/^[0-9a-f]{24}$/),
      name: 'Trà trái cây',
      slug: 'tra-trai-cay',
      order: 1,
      isActive: true,
    });
    expect(created._id).toBeUndefined();

    const publicList = await request(app).get('/api/categories');
    expect(publicList.status).toBe(200);
    expect(publicList.body.success).toBe(true);
    expect(publicList.body.data.map((category) => category.id)).toEqual([created.id]);

    const updated = await auth(request(app).put(`/api/categories/${created.id}`)).send({
      name: 'Trà trái cây mùa hè',
      order: 3,
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({
      id: created.id,
      name: 'Trà trái cây mùa hè',
      slug: 'tra-trai-cay', // đổi tên không đổi slug để không phá link
      order: 3,
      isActive: true,
    });

    const removed = await auth(request(app).delete(`/api/categories/${created.id}`));
    expect(removed.status).toBe(200);
    expect(removed.body.data).toMatchObject({ id: created.id, isActive: false });

    const publicAfter = await request(app).get('/api/categories');
    expect(publicAfter.body.data).toEqual([]);

    const adminList = await auth(request(app).get('/api/categories?includeInactive=true'));
    expect(adminList.status).toBe(200);
    expect(adminList.body.data).toHaveLength(1);
    expect(adminList.body.data[0]).toMatchObject({ id: created.id, isActive: false });
  });

  it('trùng tên/slug trả 409, cập nhật rỗng trả 400 và sửa nhóm không tồn tại trả 404', async () => {
    await createCategory({ name: 'Trà trái cây' });

    const duplicate = await auth(request(app).post('/api/categories')).send({
      name: 'Trà trái cây',
    });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toEqual({
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'Nhóm món này đã tồn tại (trùng tên hoặc slug)',
      },
    });

    const emptyUpdate = await auth(
      request(app).put('/api/categories/652f1f77bcf86cd799439099'),
    ).send({});
    expect(emptyUpdate.status).toBe(400);
    expect(emptyUpdate.body.error.code).toBe('VALIDATION_ERROR');
    expect(emptyUpdate.body.error.details).toEqual([
      { field: 'body', message: 'Cần ít nhất một trường để cập nhật' },
    ]);

    const missing = await auth(request(app).put('/api/categories/652f1f77bcf86cd799439099')).send({
      name: 'Không tồn tại',
    });
    expect(missing.status).toBe(404);
    expect(missing.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy nhóm món',
    });
  });
});

describe('CRUD món /api/items', () => {
  it('tạo món (populate nhóm), lọc/tìm kiếm, sửa và xoá mềm', async () => {
    const category = await createCategory({ name: 'Trà trái cây' });
    const created = await createItem(category.id);

    expect(created).toMatchObject({
      id: expect.stringMatching(/^[0-9a-f]{24}$/),
      name: 'Cà phê sữa đá',
      slug: 'ca-phe-sua-da',
      description: 'Cà phê phin sữa đặc',
      price: 25000,
      unit: 'phần',
      order: 0,
      isActive: true,
      category: {
        id: category.id,
        name: 'Trà trái cây',
        slug: 'tra-trai-cay',
      },
    });

    const list = await request(app).get('/api/items?category=tra-trai-cay&q=s%E1%BB%AFa');
    expect(list.status).toBe(200);
    expect(list.body.data).toMatchObject({
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
    expect(list.body.data.items.map((item) => item.id)).toEqual([created.id]);

    const detail = await request(app).get('/api/items/ca-phe-sua-da');
    expect(detail.status).toBe(200);
    expect(detail.body.data).toMatchObject({
      id: created.id,
      name: 'Cà phê sữa đá',
      price: 25000,
    });

    const updated = await auth(request(app).put(`/api/items/${created.id}`)).send({
      name: 'Cà phê sữa đá đặc biệt',
      price: 30000,
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({
      id: created.id,
      name: 'Cà phê sữa đá đặc biệt',
      slug: 'ca-phe-sua-da',
      price: 30000,
    });

    const removed = await auth(request(app).delete(`/api/items/${created.id}`));
    expect(removed.status).toBe(200);
    expect(removed.body.data).toMatchObject({ id: created.id, isActive: false });

    const publicList = await request(app).get('/api/items');
    expect(publicList.status).toBe(200);
    expect(publicList.body.data).toMatchObject({ items: [], total: 0, totalPages: 0 });

    const hiddenDetail = await request(app).get('/api/items/ca-phe-sua-da');
    expect(hiddenDetail.status).toBe(404);
    expect(hiddenDetail.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy món',
    });

    const adminList = await auth(request(app).get('/api/items?includeInactive=true'));
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.items).toHaveLength(1);
    expect(adminList.body.data.items[0]).toMatchObject({ id: created.id, isActive: false });
  });

  it('trả 400 kèm details khi giá lẻ / thiếu trường / nhóm không tồn tại, 409 khi trùng tên', async () => {
    const category = await createCategory({ name: 'Trà trái cây' });

    const oddPrice = await auth(request(app).post('/api/items')).send({
      name: 'Trà đào',
      price: 25000.5,
      category: category.id,
    });
    expect(oddPrice.status).toBe(400);
    expect(oddPrice.body.error.code).toBe('VALIDATION_ERROR');
    expect(oddPrice.body.error.details).toEqual([
      { field: 'price', message: 'Giá phải là số nguyên (đồng)' },
    ]);

    const missingName = await auth(request(app).post('/api/items')).send({
      price: 25000,
      category: category.id,
    });
    expect(missingName.status).toBe(400);
    expect(missingName.body.error.details).toEqual(
      expect.arrayContaining([{ field: 'name', message: 'Tên món là bắt buộc' }]),
    );

    const unknownCategory = await auth(request(app).post('/api/items')).send({
      name: 'Trà đào',
      price: 30000,
      category: '652f1f77bcf86cd799439099',
    });
    expect(unknownCategory.status).toBe(400);
    expect(unknownCategory.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Dữ liệu không hợp lệ',
      details: [{ field: 'category', message: 'Nhóm món không tồn tại' }],
    });

    await createItem(category.id, { name: 'Trà đào', price: 30000 });
    const duplicate = await auth(request(app).post('/api/items')).send({
      name: 'Trà đào',
      price: 32000,
      category: category.id,
    });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toEqual({
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'Món này đã tồn tại (trùng tên hoặc slug)',
      },
    });
  });

  it('chặn xoá nhóm còn món đang hiển thị (409), cho xoá sau khi món đã ẩn', async () => {
    const category = await createCategory({ name: 'Trà trái cây' });
    const item = await createItem(category.id, { name: 'Trà đào', price: 30000 });

    const blocked = await auth(request(app).delete(`/api/categories/${category.id}`));
    expect(blocked.status).toBe(409);
    expect(blocked.body.error.code).toBe('CONFLICT');
    expect(blocked.body.error.message).toMatch(/Nhóm còn 1 món đang hiển thị/);

    await auth(request(app).delete(`/api/items/${item.id}`)).expect(200);

    const removed = await auth(request(app).delete(`/api/categories/${category.id}`));
    expect(removed.status).toBe(200);
    expect(removed.body.data.isActive).toBe(false);
  });
});

// Test API nén phản hồi HTTP bằng `compression` (WBS 6.4): gzip khi vượt ngưỡng 1KB.
const { describe, it, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');

const { app, request, Item, Category, startTestDb, resetRateLimits } = require('./helpers');

let db;

beforeAll(async () => {
  db = await startTestDb();
});

afterAll(async () => {
  await db?.stop();
});

beforeEach(async () => {
  await Promise.all([Item.deleteMany({}), Category.deleteMany({})]);
  resetRateLimits();
});

/** Tạo danh sách đủ lớn (> 1KB JSON) để vượt ngưỡng nén mặc định của compression. */
async function seedLargeList() {
  const category = await Category.create({ name: 'Nén phản hồi', order: 1 });
  const items = Array.from({ length: 20 }, (_, index) => ({
    name: `Món kiểm tra nén ${index + 1}`,
    price: 25000 + index * 1000,
    category: category._id,
    description:
      'Mô tả đủ dài để tổng phản hồi vượt ngưỡng nén 1KB của middleware compression. '.repeat(3),
    order: index,
  }));
  await Item.insertMany(items);
}

describe('nén phản hồi HTTP (compression)', () => {
  it('trả Content-Encoding: gzip khi client gửi Accept-Encoding: gzip và response vượt ngưỡng', async () => {
    await seedLargeList();

    const res = await request(app).get('/api/items?limit=100').set('Accept-Encoding', 'gzip');

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBe('gzip');
    expect(res.headers.vary).toMatch(/accept-encoding/i);
    expect(res.body.data.items).toHaveLength(20);
  });

  it('không nén khi client chỉ nhận bản không nén (Accept-Encoding: identity)', async () => {
    await seedLargeList();

    const res = await request(app).get('/api/items?limit=100').set('Accept-Encoding', 'identity');

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBeUndefined();
    expect(res.body.data.items).toHaveLength(20);
  });

  it('không nén phản hồi nhỏ dưới ngưỡng 1KB', async () => {
    const res = await request(app).get('/api/health').set('Accept-Encoding', 'gzip');

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBeUndefined();
  });
});

// Kiểm thử POST /api/upload (WBS 5.3) — không cần MongoDB.
// Thư mục upload tạm được đặt trước khi nạp app để express.static trỏ đúng chỗ.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { describe, it, before, after } = require('node:test');

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'nhago-upload-'));
process.env.UPLOAD_DIR = TMP_DIR;

const app = require('../src/app');
const { User } = require('../src/model');
const { signToken } = require('../src/utils/token');
const { detectImageType } = require('../src/services/upload.service');

const USER_ID = '652f1f77bcf86cd799439011';
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lK3Q6wAAAABJRU5ErkJggg==',
  'base64',
);
const JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
]);
const WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x1a, 0x00, 0x00, 0x00]),
  Buffer.from('WEBPVP8 '),
  Buffer.alloc(18),
]);

let server;
let baseUrl;
let token;
const originalFindById = User.findById;

before(async () => {
  // requireAuth cần User.findById(...).select(); stub để test HTTP không cần Atlas.
  User.findById = () => ({
    select: async () => ({ _id: USER_ID, role: 'admin', tokenVersion: 0 }),
  });

  token = signToken({ id: USER_ID, role: 'admin', tokenVersion: 0 });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findById = originalFindById;
  await new Promise((resolve) => server.close(resolve));
  await fsp.rm(TMP_DIR, { recursive: true, force: true });
});

async function upload(
  buffer,
  {
    type = 'image/png',
    filename = 'anh.png',
    field = 'image',
    authToken = token,
    extraFiles = [],
  } = {},
) {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type }), filename);
  for (const file of extraFiles) {
    form.append(field, new Blob([file.buffer], { type: file.type }), file.filename);
  }

  const response = await fetch(`${baseUrl}/api/upload`, {
    method: 'POST',
    headers: authToken ? { authorization: `Bearer ${authToken}` } : {},
    body: form,
  });

  return { status: response.status, body: await response.json() };
}

function savedFiles() {
  return fs.existsSync(TMP_DIR) ? fs.readdirSync(TMP_DIR) : [];
}

describe('detectImageType', () => {
  it('nhận đúng chữ ký JPG, PNG, WebP', () => {
    assert.equal(detectImageType(PNG), 'image/png');
    assert.equal(detectImageType(JPEG), 'image/jpeg');
    assert.equal(detectImageType(WEBP), 'image/webp');
  });

  it('trả null cho file không phải ảnh hoặc quá ngắn', () => {
    assert.equal(detectImageType(Buffer.from('Xin chào, đây không phải ảnh')), null);
    assert.equal(detectImageType(Buffer.from([0xff, 0xd8])), null);
    assert.equal(detectImageType(null), null);
  });
});

describe('POST /api/upload', () => {
  it('thiếu token: 401, không ghi file', async () => {
    const before = savedFiles().length;
    const res = await upload(PNG, { authToken: null });

    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
    assert.equal(savedFiles().length, before);
  });

  it('upload PNG hợp lệ: 201, tên file do server sinh, đọc lại được qua /uploads', async () => {
    const res = await upload(PNG, { filename: '../../anh-cua-toi.png' });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.url, /^\/uploads\/image-\d+-[0-9a-f]{12}\.png$/);
    assert.match(res.body.data.filename, /^image-\d+-[0-9a-f]{12}\.png$/);
    assert.equal(res.body.data.mimetype, 'image/png');
    assert.equal(res.body.data.size, PNG.length);
    assert.equal('originalname' in res.body.data, false);

    const diskPath = path.join(TMP_DIR, res.body.data.filename);
    assert.equal(path.dirname(diskPath), TMP_DIR);
    assert.deepEqual(await fsp.readFile(diskPath), PNG);

    const served = await fetch(`${baseUrl}${res.body.data.url}`);
    assert.equal(served.status, 200);
    assert.match(served.headers.get('content-type'), /^image\/png/);
    assert.deepEqual(Buffer.from(await served.arrayBuffer()), PNG);
  });

  it('nhận JPEG và WebP, đặt đúng đuôi file', async () => {
    const jpeg = await upload(JPEG, { type: 'image/jpeg', filename: 'anh.jpg' });
    assert.equal(jpeg.status, 201);
    assert.match(jpeg.body.data.filename, /\.jpg$/);
    assert.equal(jpeg.body.data.mimetype, 'image/jpeg');

    const webp = await upload(WEBP, { type: 'image/webp', filename: 'anh.webp' });
    assert.equal(webp.status, 201);
    assert.match(webp.body.data.filename, /\.webp$/);
    assert.equal(webp.body.data.mimetype, 'image/webp');
  });

  it('chặn loại file không nằm trong danh sách (text/plain)', async () => {
    const before = savedFiles().length;
    const res = await upload(Buffer.from('<!doctype html><script>alert(1)</script>'), {
      type: 'text/plain',
      filename: 'la.html',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.match(res.body.error.message, /JPG, PNG hoặc WebP/);
    assert.equal(savedFiles().length, before);
  });

  it('chặn file giả mạo Content-Type: text đội lốt image/png', async () => {
    const before = savedFiles().length;
    const res = await upload(Buffer.from('day khong phai anh'), { type: 'image/png' });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.match(res.body.error.message, /không phải ảnh/);
    assert.equal(savedFiles().length, before);
  });

  it('chặn khi loại khai báo không khớp chữ ký (PNG đội lốt JPEG)', async () => {
    const before = savedFiles().length;
    const res = await upload(PNG, { type: 'image/jpeg', filename: 'anh.jpg' });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.match(res.body.error.message, /không khớp/);
    assert.equal(savedFiles().length, before);
  });

  it('chặn ảnh lớn hơn 2MB: 413, không ghi file', async () => {
    const before = savedFiles().length;
    const tooLarge = Buffer.alloc(2 * 1024 * 1024 + 1, 0xff);
    const res = await upload(tooLarge, { type: 'image/jpeg', filename: 'qua-lon.jpg' });

    assert.equal(res.status, 413);
    assert.equal(res.body.error.code, 'PAYLOAD_TOO_LARGE');
    assert.match(res.body.error.message, /2MB/);
    assert.equal(savedFiles().length, before);
  });

  it('chặn file rỗng', async () => {
    const res = await upload(Buffer.alloc(0), { type: 'image/png' });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.match(res.body.error.message, /rỗng/);
  });

  it('thiếu file: 400 và hướng dẫn đúng trường', async () => {
    const form = new FormData();
    const response = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.match(body.error.message, /trường "image"/);
  });

  it('sai tên trường: 400, không ghi file', async () => {
    const before = savedFiles().length;
    const res = await upload(PNG, { field: 'file' });

    assert.equal(res.status, 400);
    assert.match(res.body.error.message, /trường "image"/);
    assert.equal(savedFiles().length, before);
  });

  it('gửi nhiều ảnh trong một request: 400', async () => {
    const before = savedFiles().length;
    const res = await upload(PNG, {
      extraFiles: [{ buffer: PNG, type: 'image/png', filename: 'anh-2.png' }],
    });

    assert.equal(res.status, 400);
    assert.equal(savedFiles().length, before);
  });
});

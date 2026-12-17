// Kiểm thử ghi log winston (WBS 5.6) — không cần CSDL, không ghi vào Server/logs thật.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { describe, it, afterEach } = require('node:test');

const { logger, createLogger, normalizeLevel, serializeError } = require('../src/config/logger');
const errorHandler = require('../src/middleware/errorHandler');
const requestLogger = require('../src/middleware/requestLogger');
const ApiError = require('../src/utils/ApiError');

async function waitFor(check, timeoutMs = 2500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = check();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error('Hết thời gian chờ ghi log');
}

/** Đọc file log dạng JSON lines; bỏ dòng đang ghi dở (nếu có). */
function readJsonLines(file) {
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
}

function closeLogger(testLogger) {
  return new Promise((resolve) => {
    if (typeof testLogger.close === 'function') {
      testLogger.close();
    }
    resolve();
  });
}

function fakeRes() {
  return {
    headersSent: false,
    statusCode: 200,
    headers: {},
    body: null,
    set(name, value) {
      this.headers[name.toLowerCase()] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('cấu hình mức log', () => {
  it('chuẩn hoá mức hợp lệ và quay về mặc định khi sai', () => {
    assert.equal(normalizeLevel(' debug '), 'debug');
    assert.equal(normalizeLevel('HTTP'), 'http');
    assert.equal(normalizeLevel('khong-co'), 'http');
    assert.equal(normalizeLevel('', 'info'), 'info');
  });
});

describe('serializeError', () => {
  it('rút gọn Error thành name/message/stack, không kèm thuộc tính lạ', () => {
    const error = new Error('hỏng kết nối');
    error.code = 'ECONN';
    error.secret = 'khong-duoc-log';

    const plain = serializeError(error);

    assert.equal(plain.name, 'Error');
    assert.equal(plain.message, 'hỏng kết nối');
    assert.match(plain.stack, /Error: hỏng kết nối/);
    assert.equal('secret' in plain, false);
    assert.equal('code' in plain, false);
    assert.deepEqual(serializeError('lỗi chuỗi'), { message: 'lỗi chuỗi' });
    assert.deepEqual(serializeError({ message: 'lỗi object' }), { message: 'lỗi object' });
    assert.deepEqual(serializeError(null), { message: 'null' });
  });
});

describe('logger mặc định', () => {
  it('im lặng khi NODE_ENV=test và không tạo transport/file log', () => {
    assert.equal(logger.silent, true);
    assert.equal(logger.transports.length, 0);
  });
});

describe('createLogger', () => {
  const tempDirs = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ghi combined.log (mọi mức từ ngưỡng) và error.log (chỉ error) dạng JSON', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nhago-log-'));
    tempDirs.push(dir);

    const testLogger = createLogger({
      dir,
      level: 'http',
      silent: false,
      console: false,
      files: true,
    });

    testLogger.info('Máy chủ đã khởi động', { module: 'server', port: 5000 });
    testLogger.http('Yêu cầu HTTP', {
      module: 'http',
      requestId: 'req-1',
      method: 'GET',
      url: '/api/health',
      status: 200,
      durationMs: 3.4,
    });
    testLogger.warn('Yêu cầu thất bại', {
      module: 'errorHandler',
      requestId: 'req-2',
      method: 'POST',
      url: '/api/contact',
      status: 400,
      code: 'VALIDATION_ERROR',
    });
    testLogger.error('Lỗi máy chủ khi xử lý yêu cầu', {
      module: 'errorHandler',
      requestId: 'req-3',
      err: serializeError(new Error('hỏng DB')),
    });
    testLogger.debug('Bị lọc vì dưới mức http', { module: 'test' });

    const combinedFile = path.join(dir, 'combined.log');
    const errorFile = path.join(dir, 'error.log');

    const combined = await waitFor(() => {
      const lines = readJsonLines(combinedFile);
      return lines.length >= 4 ? lines : null;
    });
    await waitFor(() => readJsonLines(errorFile).length >= 1);

    assert.deepEqual(
      combined.map((row) => row.level),
      ['info', 'http', 'warn', 'error'],
    );
    assert.equal(combined[1].requestId, 'req-1');
    assert.equal(combined[1].status, 200);
    assert.equal(combined[1].durationMs, 3.4);
    assert.match(combined[0].timestamp, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(combined[0].module, 'server');
    assert.equal(
      combined.some((row) => row.message === 'Bị lọc vì dưới mức http'),
      false,
    );

    const errors = readJsonLines(errorFile);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].level, 'error');
    assert.equal(errors[0].requestId, 'req-3');
    assert.equal(errors[0].err.message, 'hỏng DB');
    assert.match(errors[0].err.stack, /Error: hỏng DB/);

    await closeLogger(testLogger);
  });

  it('silent thì không ghi file và không tạo thư mục log', () => {
    const dir = path.join(os.tmpdir(), `nhago-log-silent-${Date.now()}`);
    tempDirs.push(dir);

    const silentLogger = createLogger({ dir, silent: true });
    silentLogger.error('không được ghi', { module: 'test' });

    assert.equal(silentLogger.silent, true);
    assert.equal(silentLogger.transports.length, 0);
    assert.equal(fs.existsSync(dir), false);
  });
});

describe('errorHandler + winston', () => {
  const originalWarn = logger.warn;
  const originalError = logger.error;

  afterEach(() => {
    logger.warn = originalWarn;
    logger.error = originalError;
  });

  it('4xx ghi mức warn kèm requestId/method/url/status/code, không log body', () => {
    const calls = [];
    logger.warn = (message, meta) => calls.push({ message, meta });

    const req = {
      id: 'req-400',
      method: 'POST',
      originalUrl: '/api/contact',
      body: { name: 'Khách bí mật', phone: '0912345678' },
      headers: { authorization: 'Bearer token-bi-mat' },
    };
    const res = fakeRes();

    errorHandler(
      ApiError.badRequest('Dữ liệu không hợp lệ', [{ field: 'name', message: 'Thiếu' }]),
      req,
      res,
      () => {},
    );

    assert.equal(res.statusCode, 400);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].message, 'Yêu cầu thất bại');
    assert.equal(calls[0].meta.module, 'errorHandler');
    assert.equal(calls[0].meta.requestId, 'req-400');
    assert.equal(calls[0].meta.method, 'POST');
    assert.equal(calls[0].meta.url, '/api/contact');
    assert.equal(calls[0].meta.status, 400);
    assert.equal(calls[0].meta.code, 'VALIDATION_ERROR');
    assert.equal(calls[0].meta.err, undefined);
    assert.equal(JSON.stringify(calls[0]).includes('Khách bí mật'), false);
    assert.equal(JSON.stringify(calls[0]).includes('token-bi-mat'), false);
  });

  it('5xx ghi mức error kèm stack, response vẫn ẩn chi tiết', () => {
    const calls = [];
    logger.error = (message, meta) => calls.push({ message, meta });

    const req = { id: 'req-500', method: 'GET', originalUrl: '/api/items' };
    const res = fakeRes();

    errorHandler(new Error('chuỗi kết nối bí mật'), req, res, () => {});

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.error.code, 'INTERNAL');
    assert.equal(JSON.stringify(res.body).includes('bí mật'), false);

    assert.equal(calls.length, 1);
    assert.equal(calls[0].message, 'Lỗi máy chủ khi xử lý yêu cầu');
    assert.equal(calls[0].meta.requestId, 'req-500');
    assert.equal(calls[0].meta.method, 'GET');
    assert.equal(calls[0].meta.url, '/api/items');
    assert.equal(calls[0].meta.status, 500);
    assert.equal(calls[0].meta.code, 'INTERNAL');
    assert.equal(calls[0].meta.err.name, 'Error');
    assert.equal(calls[0].meta.err.message, 'chuỗi kết nối bí mật');
    assert.match(calls[0].meta.err.stack, /Error: chuỗi kết nối bí mật/);
  });
});

describe('requestLogger', () => {
  it('ghi log http khi response finish, không ghi body/header', () => {
    const calls = [];
    const originalHttp = logger.http;
    logger.http = (message, meta) => calls.push({ message, meta });

    try {
      const req = {
        id: 'req-http',
        method: 'GET',
        originalUrl: '/api/health',
        headers: { authorization: 'Bearer bi-mat' },
        body: { password: 'bi-mat' },
      };
      const res = new EventEmitter();
      res.statusCode = 200;

      let nextCalled = false;
      requestLogger(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, true);
      assert.equal(calls.length, 0);

      res.emit('finish');

      assert.equal(calls.length, 1);
      assert.equal(calls[0].message, 'Yêu cầu HTTP');
      assert.equal(calls[0].meta.module, 'http');
      assert.equal(calls[0].meta.requestId, 'req-http');
      assert.equal(calls[0].meta.method, 'GET');
      assert.equal(calls[0].meta.url, '/api/health');
      assert.equal(calls[0].meta.status, 200);
      assert.equal(typeof calls[0].meta.durationMs, 'number');
      assert.equal(calls[0].meta.headers, undefined);
      assert.equal(calls[0].meta.body, undefined);
      assert.equal(JSON.stringify(calls[0]).includes('bi-mat'), false);
    } finally {
      logger.http = originalHttp;
    }
  });
});

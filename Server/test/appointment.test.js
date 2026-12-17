// Kiểm thử đặt lịch hẹn (WBS 5.5) — validation zod + HTTP thật, không cần MongoDB.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after, beforeEach } = require('node:test');

const app = require('../src/app');
const { Appointment, User } = require('../src/model');
const { appointmentLimiter } = require('../src/middleware/rateLimit');
const { signToken } = require('../src/utils/token');
const {
  appointmentCreateSchema,
  appointmentStatusUpdateSchema,
  appointmentListQuerySchema,
  todayInSiteTz,
  nowTimeInSiteTz,
  addDays,
  MAX_DAYS_AHEAD,
} = require('../src/validation/appointment.validation');

const USER_ID = '652f1f77bcf86cd799439011';
const APPOINTMENT_ID = '653f1f77bcf86cd799439033';

const TODAY = todayInSiteTz();
const TOMORROW = addDays(TODAY, 1);

const VALID = {
  name: 'Chị Lan',
  phone: '0912 345 678',
  service: 'Đặt bàn 4 người',
  date: TOMORROW,
  time: '09:30',
  note: 'Ngồi gần cửa sổ',
};

let server;
let baseUrl;
let token;

const originalUserFindById = User.findById;
const originalAppointment = {
  find: Appointment.find,
  findById: Appointment.findById,
  create: Appointment.create,
  countDocuments: Appointment.countDocuments,
};

/** Trả về map `field -> thông báo lỗi đầu tiên` của zod. */
function issues(schema, payload) {
  const result = schema.safeParse(payload);
  assert.equal(result.success, false, 'payload phải không hợp lệ');

  const map = {};
  for (const issue of result.error.issues) {
    const field = issue.path.join('.');
    if (!(field in map)) map[field] = issue.message;
  }
  return map;
}

function appointmentDoc(overrides = {}) {
  return {
    _id: APPOINTMENT_ID,
    id: APPOINTMENT_ID,
    name: 'Chị Lan',
    phone: '0912 345 678',
    service: 'Đặt bàn 4 người',
    date: new Date('2030-01-10T00:00:00.000Z'),
    time: '09:30',
    status: 'pending',
    note: '',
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
  Object.assign(Appointment, originalAppointment);
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  Object.assign(Appointment, originalAppointment);
  for (const key of ['127.0.0.1', '::1', '::ffff:127.0.0.1']) {
    appointmentLimiter.resetKey(key);
  }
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

describe('appointment validation', () => {
  it('nhận lịch hợp lệ, trim dữ liệu và bỏ trường lạ/status do client gửi', () => {
    const result = appointmentCreateSchema.safeParse({
      ...VALID,
      name: '  Chị Lan  ',
      service: '  Đặt bàn 4 người  ',
      note: '  Ngồi gần cửa sổ  ',
      status: 'confirmed',
      isAdmin: true,
      website: 'http://spam.example',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.name, 'Chị Lan');
    assert.equal(result.data.service, 'Đặt bàn 4 người');
    assert.equal(result.data.note, 'Ngồi gần cửa sổ');
    assert.equal('status' in result.data, false);
    assert.equal('isAdmin' in result.data, false);
    assert.equal(result.data.website, 'http://spam.example');
  });

  it('bắt buộc tên, SĐT, dịch vụ và báo đúng câu tiếng Việt', () => {
    const name = issues(appointmentCreateSchema, { ...VALID, name: '' }).name;
    assert.equal(name, 'Vui lòng nhập họ tên.');
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, name: 'A' }).name,
      'Họ tên cần ít nhất 2 ký tự.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, name: 'a'.repeat(81) }).name,
      'Họ tên tối đa 80 ký tự.',
    );

    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, phone: '12345' }).phone,
      'Số điện thoại chưa đúng (8–12 số).',
    );
    assert.equal(
      appointmentCreateSchema.safeParse({ ...VALID, phone: '+84 912 345 678' }).success,
      true,
    );

    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, service: '' }).service,
      'Vui lòng nhập dịch vụ hoặc mục đích hẹn.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, service: 'a'.repeat(121) }).service,
      'Dịch vụ tối đa 120 ký tự.',
    );
  });

  it('ngày hẹn: bắt buộc, đúng lịch, không ở quá khứ, không quá 90 ngày', () => {
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, date: '' }).date,
      'Vui lòng chọn ngày hẹn.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, date: '2030-02-30' }).date,
      'Ngày hẹn không hợp lệ.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, date: addDays(TODAY, -1) }).date,
      'Ngày hẹn không được ở quá khứ.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, date: addDays(TODAY, MAX_DAYS_AHEAD + 1) }).date,
      `Chỉ nhận lịch hẹn trong vòng ${MAX_DAYS_AHEAD} ngày tới.`,
    );
    assert.equal(
      appointmentCreateSchema.safeParse({ ...VALID, date: addDays(TODAY, MAX_DAYS_AHEAD) }).success,
      true,
    );
  });

  it('giờ hẹn: đúng HH:mm, hôm nay không nhận giờ đã qua', () => {
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, time: '' }).time,
      'Vui lòng chọn giờ hẹn.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, time: '9:30' }).time,
      'Giờ hẹn phải có dạng HH:mm.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, time: '25:00' }).time,
      'Giờ hẹn phải có dạng HH:mm.',
    );
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, date: TODAY, time: nowTimeInSiteTz() }).time,
      'Giờ hẹn đã qua, vui lòng chọn giờ khác.',
    );
  });

  it('ghi chú tối đa 500 ký tự; status và query lọc phải đúng enum/ngày', () => {
    assert.equal(
      issues(appointmentCreateSchema, { ...VALID, note: 'a'.repeat(501) }).note,
      'Ghi chú tối đa 500 ký tự.',
    );
    assert.equal(appointmentCreateSchema.safeParse({ ...VALID, note: '' }).success, true);

    for (const status of ['pending', 'confirmed', 'cancelled', 'done']) {
      assert.equal(appointmentStatusUpdateSchema.safeParse({ status }).success, true);
    }
    assert.equal(
      issues(appointmentStatusUpdateSchema, { status: 'approved' }).status,
      'Trạng thái lịch hẹn không hợp lệ',
    );

    const query = appointmentListQuerySchema.parse({ status: 'pending', date: '2030-01-10' });
    assert.deepEqual(query, { status: 'pending', date: '2030-01-10' });
    assert.ok(issues(appointmentListQuerySchema, { date: '2030-02-30' }).date);
  });
});

describe('POST /api/appointments', () => {
  it('khách đặt lịch hợp lệ: 201, lưu ngày UTC, status do server quyết định', async () => {
    let seenFilter = null;
    let saved = null;
    Appointment.countDocuments = async (filter) => {
      seenFilter = filter;
      return 0;
    };
    Appointment.create = async (data) => {
      saved = data;
      return { id: APPOINTMENT_ID, ...data, status: 'pending' };
    };

    const res = await call('/api/appointments', {
      method: 'POST',
      authToken: null,
      body: { ...VALID, status: 'confirmed', isAdmin: true },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.deepEqual(Object.keys(res.body.data).sort(), ['date', 'id', 'status', 'time']);
    assert.equal(res.body.data.id, APPOINTMENT_ID);
    assert.equal(res.body.data.status, 'pending');
    assert.equal(res.body.data.date, TOMORROW);
    assert.equal(res.body.data.time, VALID.time);

    assert.equal(seenFilter.date.toISOString(), `${TOMORROW}T00:00:00.000Z`);
    assert.equal(seenFilter.time, VALID.time);
    assert.deepEqual(seenFilter.status, { $in: ['pending', 'confirmed'] });

    assert.equal(saved.status, undefined, 'status phải để model mặc định pending');
    assert.equal(saved.date.toISOString(), `${TOMORROW}T00:00:00.000Z`);
    assert.equal(saved.note, VALID.note);
    assert.equal(saved.name, VALID.name);
  });

  it('trùng giờ còn lịch pending/confirmed: 409 CONFLICT, không tạo bản ghi', async () => {
    let createCalled = false;
    Appointment.countDocuments = async () => 1;
    Appointment.create = async () => {
      createCalled = true;
    };

    const res = await call('/api/appointments', { method: 'POST', authToken: null, body: VALID });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.match(res.body.error.message, /đã có lịch hẹn/);
    assert.equal(createCalled, false);
  });

  it('honeypot có giá trị: giả lập thành công, không kiểm tra trùng/không ghi CSDL', async () => {
    Appointment.countDocuments = async () => {
      throw new Error('không được kiểm tra trùng với honeypot');
    };
    Appointment.create = async () => {
      throw new Error('không được ghi CSDL với honeypot');
    };

    const res = await call('/api/appointments', {
      method: 'POST',
      authToken: null,
      body: { ...VALID, website: 'http://spam.example' },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.id, /^[0-9a-f]{24}$/);
    assert.notEqual(res.body.data.id, APPOINTMENT_ID);
    assert.equal(res.body.data.status, 'pending');
  });

  it('dữ liệu sai trả 400 kèm details tiếng Việt theo từng ô', async () => {
    const res = await call('/api/appointments', {
      method: 'POST',
      authToken: null,
      body: { name: 'A', phone: '123', service: '', date: '2030-02-30', time: '9:30' },
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');

    const details = Object.fromEntries(
      res.body.error.details.map((item) => [item.field, item.message]),
    );
    assert.equal(details.name, 'Họ tên cần ít nhất 2 ký tự.');
    assert.equal(details.phone, 'Số điện thoại chưa đúng (8–12 số).');
    assert.equal(details.service, 'Vui lòng nhập dịch vụ hoặc mục đích hẹn.');
    assert.equal(details.date, 'Ngày hẹn không hợp lệ.');
    assert.equal(details.time, 'Giờ hẹn phải có dạng HH:mm.');
  });

  it('quá 5 lượt / 10 phút từ cùng IP: lượt thứ 6 trả 429', async () => {
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const allowed = await call('/api/appointments', {
        method: 'POST',
        authToken: null,
        body: {},
      });
      assert.equal(allowed.status, 400, `lượt ${attempt} vẫn phải qua rate limit`);
    }

    const blocked = await call('/api/appointments', {
      method: 'POST',
      authToken: null,
      body: VALID,
    });

    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'TOO_MANY_REQUESTS');
    assert.match(blocked.body.error.message, /đặt lịch quá nhiều lần/);
  });
});

describe('GET /api/appointments', () => {
  it('admin lọc theo status/date và sắp theo ngày, giờ, thời điểm tạo', async () => {
    let seenFilter = null;
    let seenSort = null;
    Appointment.find = (filter) => ({
      async sort(sort) {
        seenFilter = filter;
        seenSort = sort;
        return [{ id: APPOINTMENT_ID, name: 'Chị Lan', status: 'pending' }];
      },
    });

    const res = await call('/api/appointments?status=pending&date=2030-01-10');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(seenFilter.status, 'pending');
    assert.equal(seenFilter.date.toISOString(), '2030-01-10T00:00:00.000Z');
    assert.deepEqual(seenSort, { date: 1, time: 1, createdAt: 1 });
  });

  it('không truyền lọc thì trả toàn bộ lịch hẹn', async () => {
    let seenFilter = null;
    Appointment.find = (filter) => {
      seenFilter = filter;
      return {
        async sort() {
          return [];
        },
      };
    };

    const res = await call('/api/appointments');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data, []);
    assert.deepEqual(seenFilter, {});
  });

  it('status/date lọc sai định dạng bị zod chặn 400', async () => {
    const badStatus = await call('/api/appointments?status=approved');
    assert.equal(badStatus.status, 400);
    assert.equal(badStatus.body.error.code, 'VALIDATION_ERROR');
    assert.equal(badStatus.body.error.details[0].field, 'status');

    const badDate = await call('/api/appointments?date=2030-02-30');
    assert.equal(badDate.status, 400);
    assert.equal(badDate.body.error.details[0].field, 'date');
  });
});

describe('PATCH /api/appointments/:id/status', () => {
  it('xác nhận lịch pending: kiểm tra trùng có loại trừ chính nó rồi lưu', async () => {
    const doc = appointmentDoc({ status: 'pending' });
    let seenFilter = null;
    Appointment.findById = async (id) => (id === APPOINTMENT_ID ? doc : null);
    Appointment.countDocuments = async (filter) => {
      seenFilter = filter;
      return 0;
    };

    const res = await call(`/api/appointments/${APPOINTMENT_ID}/status`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'confirmed');
    assert.equal(doc.status, 'confirmed');
    assert.equal(doc.saveCalls, 1);
    assert.equal(seenFilter.date.toISOString(), '2030-01-10T00:00:00.000Z');
    assert.equal(seenFilter.time, '09:30');
    assert.deepEqual(seenFilter.status, { $in: ['pending', 'confirmed'] });
    assert.deepEqual(seenFilter._id, { $ne: APPOINTMENT_ID });
  });

  it('hoàn tất/huỷ lịch không cần kiểm tra trùng giờ', async () => {
    const doc = appointmentDoc({ status: 'confirmed' });
    Appointment.findById = async () => doc;
    Appointment.countDocuments = async () => {
      throw new Error('không được kiểm tra trùng khi huỷ/hoàn tất');
    };

    const res = await call(`/api/appointments/${APPOINTMENT_ID}/status`, {
      method: 'PATCH',
      body: { status: 'done' },
    });

    assert.equal(res.status, 200);
    assert.equal(doc.status, 'done');
    assert.equal(doc.saveCalls, 1);
  });

  it('xác nhận lại lịch đã huỷ khi khung giờ đã có người khác: 409 CONFLICT', async () => {
    const doc = appointmentDoc({ status: 'cancelled' });
    Appointment.findById = async () => doc;
    Appointment.countDocuments = async () => 1;

    const res = await call(`/api/appointments/${APPOINTMENT_ID}/status`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.equal(doc.status, 'cancelled');
    assert.equal(doc.saveCalls, 0);
  });

  it('id sai định dạng hoặc status lạ: 400', async () => {
    const badId = await call('/api/appointments/khong-phai-id/status', {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });
    assert.equal(badId.status, 400);
    assert.equal(badId.body.error.code, 'VALIDATION_ERROR');

    const badStatus = await call(`/api/appointments/${APPOINTMENT_ID}/status`, {
      method: 'PATCH',
      body: { status: 'approved' },
    });
    assert.equal(badStatus.status, 400);
    assert.equal(badStatus.body.error.details[0].field, 'status');
  });

  it('không tìm thấy lịch hẹn: 404', async () => {
    Appointment.findById = async () => null;

    const res = await call(`/api/appointments/${APPOINTMENT_ID}/status`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });

    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });
});

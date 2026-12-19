const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { TIME_RE, isEmail } = require('../utils/validators');

const DAY_LABEL = ['', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

/** Một dòng giờ mở cửa. day: 1 = Thứ 2 … 7 = Chủ nhật. */
const openingHourSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: [true, 'Thứ là bắt buộc'],
      min: [1, 'Thứ phải từ 1 (Thứ 2) đến 7 (Chủ nhật)'],
      max: [7, 'Thứ phải từ 1 (Thứ 2) đến 7 (Chủ nhật)'],
    },
    open: {
      type: String,
      default: '07:00',
      match: [TIME_RE, 'Giờ mở cửa phải có dạng HH:mm'],
    },
    close: {
      type: String,
      default: '22:00',
      match: [TIME_RE, 'Giờ đóng cửa phải có dạng HH:mm'],
    },
    closed: { type: Boolean, default: false },
  },
  { _id: false },
);

openingHourSchema.path('close').validate(function closeAfterOpen(value) {
  if (this.closed) return true;
  // Định dạng sai đã có validator `match` báo lỗi, tránh báo trùng
  if (!TIME_RE.test(this.open) || !TIME_RE.test(value)) return true;
  return value > this.open; // "HH:mm" so sánh chuỗi vẫn đúng thứ tự
}, 'Giờ đóng cửa phải sau giờ mở cửa');

openingHourSchema.path('open').validate(function openBeforeClose(value) {
  if (this.closed) return true;
  if (!TIME_RE.test(value) || !TIME_RE.test(this.close)) return true;
  return value < this.close;
}, 'Giờ mở cửa phải trước giờ đóng cửa');

const DEFAULT_HOURS = [1, 2, 3, 4, 5, 6, 7].map((day) => ({
  day,
  open: '07:00',
  close: '22:00',
  closed: false,
}));

/**
 * Thông tin cơ sở — collection singleton, chỉ có đúng 1 document với key = "main".
 * Luôn đọc/ghi qua getSingleton()/findOneAndUpdate, không tạo bản ghi thứ hai.
 */
const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      enum: { values: ['main'], message: 'Chỉ hỗ trợ bản ghi "main"' },
      unique: true,
      immutable: true,
    },
    businessName: {
      type: String,
      default: 'Cơ sở kinh doanh',
      trim: true,
      maxlength: [120, 'Tên cơ sở tối đa 120 ký tự'],
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
      maxlength: [160, 'Khẩu hiệu tối đa 160 ký tự'],
    },
    about: {
      type: String,
      default: '',
      trim: true,
      maxlength: [5000, 'Giới thiệu tối đa 5000 ký tự'],
    },
    address: {
      type: String,
      default: '',
      trim: true,
      maxlength: [255, 'Địa chỉ tối đa 255 ký tự'],
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: [20, 'Số điện thoại tối đa 20 ký tự'],
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email tối đa 254 ký tự'],
      validate: {
        validator: isEmail,
        message: 'Email không hợp lệ',
      },
    },
    zalo: { type: String, default: '', trim: true, maxlength: [255, 'Link Zalo tối đa 255 ký tự'] },
    openingHours: {
      type: [openingHourSchema],
      default: () => DEFAULT_HOURS.map((hour) => ({ ...hour })),
      validate: {
        validator: (hours) => new Set(hours.map((hour) => hour.day)).size === hours.length,
        message: 'Mỗi thứ chỉ được xuất hiện một lần trong giờ mở cửa',
      },
    },
    mapUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Link bản đồ tối đa 500 ký tự'],
    },
    socialLinks: {
      facebook: { type: String, default: '', trim: true, maxlength: 255 },
      instagram: { type: String, default: '', trim: true, maxlength: 255 },
    },
    logo: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Đường dẫn logo tối đa 500 ký tự'],
    },
  },
  { timestamps: true, versionKey: false, toJSON: baseToJSON },
);

/** Lấy document cấu hình; tự tạo bản ghi mặc định nếu chưa có. */
settingsSchema.statics.getSingleton = function getSingleton() {
  return this.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
};

settingsSchema.statics.DAY_LABEL = DAY_LABEL;

module.exports = mongoose.model('Settings', settingsSchema);

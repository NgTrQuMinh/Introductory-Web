const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { TIME_RE, isPhoneNumber } = require('../utils/validators');

/**
 * Lịch hẹn — tạo sẵn theo WBS 3.2, dùng thật từ WBS 5.5:
 * khách đặt lịch tại `/dat-lich`, admin quản lý trạng thái tại `/admin/lich-hen`.
 * API: `POST/GET /api/appointments`, `PATCH /api/appointments/:id/status`.
 */
const appointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Họ tên là bắt buộc'],
      trim: true,
      maxlength: [80, 'Họ tên tối đa 80 ký tự'],
    },
    phone: {
      type: String,
      required: [true, 'Số điện thoại là bắt buộc'],
      trim: true,
      maxlength: [20, 'Số điện thoại tối đa 20 ký tự'],
      validate: {
        validator: isPhoneNumber,
        message: 'Số điện thoại chưa đúng (8–12 số)',
      },
    },
    service: {
      type: String,
      required: [true, 'Dịch vụ là bắt buộc'],
      trim: true,
      maxlength: [120, 'Dịch vụ tối đa 120 ký tự'],
    },
    date: {
      type: Date,
      required: [true, 'Ngày hẹn là bắt buộc'],
    },
    time: {
      type: String,
      required: [true, 'Giờ hẹn là bắt buộc'],
      match: [TIME_RE, 'Giờ hẹn phải có dạng HH:mm'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'cancelled', 'done'],
        message: 'Trạng thái lịch hẹn không hợp lệ',
      },
      default: 'pending',
    },
    note: { type: String, default: '', trim: true, maxlength: [500, 'Ghi chú tối đa 500 ký tự'] },
  },
  { timestamps: true, versionKey: false, toJSON: baseToJSON },
);

// Admin lọc lịch theo trạng thái, sắp theo ngày
appointmentSchema.index({ status: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);

const { Settings } = require('../model');

const SCALAR_FIELDS = [
  'businessName',
  'tagline',
  'about',
  'address',
  'phone',
  'email',
  'zalo',
  'openingHours',
  'mapUrl',
  'logo',
];

// Chỉ các trường khách dùng; không trả key, timestamps hay metadata nội bộ của MongoDB.
const PUBLIC_FIELDS = [
  'businessName',
  'tagline',
  'about',
  'address',
  'phone',
  'email',
  'zalo',
  'openingHours',
  'mapUrl',
  'socialLinks',
  'logo',
];

function toPublicSettings(settings) {
  const plain = typeof settings.toObject === 'function' ? settings.toObject() : settings;
  const result = {};
  for (const field of PUBLIC_FIELDS) {
    if (plain[field] !== undefined) result[field] = plain[field];
  }
  return result;
}

/** Đọc bản ghi cài đặt duy nhất (tự tạo mặc định nếu chưa có). */
async function get() {
  return toPublicSettings(await Settings.getSingleton());
}

/** Cập nhật từng trường đã validate; giữ nguyên các trường không gửi lên. */
async function update(data) {
  const settings = await Settings.getSingleton();

  for (const field of SCALAR_FIELDS) {
    if (data[field] !== undefined) settings[field] = data[field];
  }

  if (data.socialLinks) {
    if (data.socialLinks.facebook !== undefined) {
      settings.socialLinks.facebook = data.socialLinks.facebook;
    }
    if (data.socialLinks.instagram !== undefined) {
      settings.socialLinks.instagram = data.socialLinks.instagram;
    }
  }

  await settings.save();
  return toPublicSettings(settings);
}

module.exports = { get, update };

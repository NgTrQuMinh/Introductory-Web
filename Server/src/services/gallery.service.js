const { Gallery } = require('../model');
const ApiError = require('../utils/ApiError');

/** Thư viện: khách chỉ thấy ảnh đang hiện, admin xem cả ảnh đã ẩn. */
async function list({ includeInactive }) {
  const filter = includeInactive ? {} : { isActive: true };
  return Gallery.find(filter).sort({ order: 1, createdAt: 1 });
}

async function getById(id) {
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Không tìm thấy ảnh trong thư viện');
  return photo;
}

async function create(data) {
  return Gallery.create(data);
}

async function update(id, data) {
  const photo = await getById(id);
  Object.assign(photo, data);
  await photo.save();
  return photo;
}

/** Xoá mềm giống món/nhóm món: ảnh biến mất khỏi trang công khai nhưng admin bật lại được. */
async function remove(id) {
  const photo = await getById(id);
  photo.isActive = false;
  await photo.save();
  return photo;
}

module.exports = { list, getById, create, update, remove };

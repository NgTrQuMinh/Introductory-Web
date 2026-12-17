const service = require('../services/gallery.service');

async function list(req, res) {
  const data = await service.list(req.validated.query);
  res.json({ success: true, data });
}

async function create(req, res) {
  const data = await service.create(req.validated.body);
  res.status(201).json({ success: true, data });
}

async function update(req, res) {
  const data = await service.update(req.validated.params.id, req.validated.body);
  res.json({ success: true, data });
}

async function remove(req, res) {
  const data = await service.remove(req.validated.params.id);
  res.json({ success: true, data });
}

module.exports = { list, create, update, remove };

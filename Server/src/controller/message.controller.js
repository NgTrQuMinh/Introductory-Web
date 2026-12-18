const service = require('../services/message.service');

async function list(req, res) {
  const data = await service.list(req.validated.query);
  res.json({ success: true, data });
}

async function getById(req, res) {
  const data = await service.getById(req.validated.params.id);
  res.json({ success: true, data });
}

async function markRead(req, res) {
  const data = await service.markRead(req.validated.params.id);
  res.json({ success: true, data });
}

async function remove(req, res) {
  const data = await service.remove(req.validated.params.id);
  res.json({ success: true, data });
}

module.exports = { list, getById, markRead, remove };

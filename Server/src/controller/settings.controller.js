const service = require('../services/settings.service');

async function get(_req, res) {
  const data = await service.get();
  res.json({ success: true, data });
}

async function update(req, res) {
  const data = await service.update(req.validated.body);
  res.json({ success: true, data });
}

module.exports = { get, update };

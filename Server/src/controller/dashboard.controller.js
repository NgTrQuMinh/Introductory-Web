const service = require('../services/dashboard.service');

async function overview(_req, res) {
  const data = await service.overview();
  res.json({ success: true, data });
}

module.exports = { overview };

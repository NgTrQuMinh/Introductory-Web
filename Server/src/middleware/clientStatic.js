const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

const NO_CACHE = 'no-cache';
const IMMUTABLE = 'public, max-age=31536000, immutable';

// Không để SPA fallback nuốt request API, ảnh upload hoặc file có đuôi (vd: /assets/x.js, /sitemap.xml).
function isSpaRoute(reqPath) {
  if (/^\/(?:api|uploads)(?:\/|$)/.test(reqPath)) return false;
  return path.extname(reqPath) === '';
}

/**
 * Phục vụ bản build React (`Client/dist`) từ cùng service Express ở production (WBS 7.2).
 * - Asset có hash của Vite trong `assets/`: cache 1 năm, immutable.
 * - `index.html` và file tĩnh không hash: `no-cache`.
 * - GET/HEAD đường dẫn không có đuôi (trừ `/api`, `/uploads`): trả `index.html` cho React Router.
 * - Thiếu `index.html`: chỉ ghi cảnh báo, API vẫn chạy bình thường.
 */
function mountClientStatic(app, { distDir, logger } = {}) {
  if (!distDir) return false;

  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    logger?.warn?.(
      'Không tìm thấy bản build client (Client/dist/index.html) — production chỉ phục vụ API. Hãy chạy npm run build trước khi khởi động.',
      { module: 'server', distDir },
    );
    return false;
  }

  app.use(
    express.static(distDir, {
      index: false,
      setHeaders(res, filePath) {
        const relative = path.relative(distDir, filePath).split(path.sep).join('/');
        res.setHeader('Cache-Control', relative.startsWith('assets/') ? IMMUTABLE : NO_CACHE);
      },
    }),
  );

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!isSpaRoute(req.path)) return next();

    res.setHeader('Cache-Control', NO_CACHE);
    return res.sendFile(indexPath, (error) => {
      if (error) next(error);
    });
  });

  return true;
}

module.exports = { mountClientStatic, isSpaRoute, NO_CACHE, IMMUTABLE };

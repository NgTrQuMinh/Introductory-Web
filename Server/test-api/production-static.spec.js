// Test API phục vụ bản build React từ Express ở production và SPA fallback (WBS 7.2).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const request = require('supertest');
const { describe, it, expect, beforeAll, afterAll } = require('@jest/globals');

const { mountClientStatic } = require('../src/middleware/clientStatic');
const notFound = require('../src/middleware/notFound');

const INDEX_HTML = '<!doctype html><html lang="vi"><body><div id="root"></div></body></html>';

let rootDir;
let distDir;
let app;

beforeAll(() => {
  rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nhago-client-static-'));
  distDir = path.join(rootDir, 'dist');
  fs.mkdirSync(path.join(distDir, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(distDir, 'images'), { recursive: true });
  fs.writeFileSync(path.join(distDir, 'index.html'), INDEX_HTML);
  fs.writeFileSync(path.join(distDir, 'assets', 'app-abc123.js'), 'console.log("ok");');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  fs.writeFileSync(path.join(distDir, 'images', 'logo.svg'), '<svg></svg>');

  app = express();
  app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
  expect(mountClientStatic(app, { distDir, logger: { warn() {} } })).toBe(true);
  app.use(notFound);
});

afterAll(() => {
  fs.rmSync(rootDir, { recursive: true, force: true });
});

describe('phục vụ Client/dist ở production (WBS 7.2)', () => {
  it('GET / trả index.html, Cache-Control no-cache', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.headers['cache-control']).toBe('no-cache');
    expect(res.text).toContain('<div id="root"></div>');
  });

  it('SPA fallback trả index.html cho route client (/menu, /admin/cai-dat)', async () => {
    for (const route of ['/menu', '/admin/cai-dat']) {
      const res = await request(app).get(route);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
      expect(res.headers['cache-control']).toBe('no-cache');
      expect(res.text).toBe(INDEX_HTML);
    }
  });

  it('HEAD route SPA trả 200 kèm header no-cache, không có body', async () => {
    const res = await request(app).head('/khong-co-trang-nay');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.headers['cache-control']).toBe('no-cache');
    expect(res.text).toBeUndefined();
  });

  it('asset có hash trong /assets cache dài hạn immutable', async () => {
    const res = await request(app).get('/assets/app-abc123.js');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(res.text).toBe('console.log("ok");');
  });

  it('file tĩnh không hash (robots.txt, images/logo.svg) trả no-cache', async () => {
    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.headers['content-type']).toMatch(/text\/plain/);
    expect(robots.headers['cache-control']).toBe('no-cache');

    const logo = await request(app).get('/images/logo.svg');
    expect(logo.status).toBe(200);
    expect(logo.headers['content-type']).toMatch(/image\/svg\+xml/);
    expect(logo.headers['cache-control']).toBe('no-cache');
  });

  it('ảnh /uploads không tồn tại trả 404 JSON, không rơi về index.html', async () => {
    const res = await request(app).get('/uploads/khong-ton-tai.png');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.text).not.toContain('<div id="root"></div>');
  });

  it('API giữ nguyên JSON: /api/health 200 và /api/khong-ton-tai 404 JSON', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ success: true, data: { status: 'ok' } });

    const missing = await request(app).get('/api/khong-ton-tai');
    expect(missing.status).toBe(404);
    expect(missing.headers['content-type']).toMatch(/application\/json/);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('file có đuôi không tồn tại (/assets/..., /sitemap.xml) trả 404 JSON, không phải HTML', async () => {
    for (const file of ['/assets/khong-ton-tai.js', '/sitemap.xml']) {
      const res = await request(app).get(file);

      expect(res.status).toBe(404);
      expect(res.headers['content-type']).toMatch(/application\/json/);
      expect(res.text).not.toContain('<div id="root"></div>');
    }
  });

  it('request không phải GET/HEAD (POST /menu) không được SPA fallback', async () => {
    const res = await request(app).post('/menu');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('thiếu Client/dist/index.html: không mount, ghi cảnh báo, API vẫn chạy', async () => {
    const missingDir = path.join(rootDir, 'khong-co-dist');
    const warnings = [];
    const mini = express();

    mini.get('/api/health', (req, res) => res.json({ success: true }));
    const mounted = mountClientStatic(mini, {
      distDir: missingDir,
      logger: { warn: (...args) => warnings.push(args) },
    });
    mini.use(notFound);

    expect(mounted).toBe(false);
    expect(warnings).toHaveLength(1);
    expect(String(warnings[0][0])).toContain('Client/dist/index.html');
    expect(warnings[0][1]).toEqual({ module: 'server', distDir: missingDir });

    const health = await request(mini).get('/api/health');
    expect(health.status).toBe(200);

    const page = await request(mini).get('/menu');
    expect(page.status).toBe(404);
    expect(page.headers['content-type']).toMatch(/application\/json/);
  });
});

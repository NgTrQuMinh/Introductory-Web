import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import {
  PUBLIC_ROUTE_PATHS,
  absoluteUrl,
  buildSitemapXml,
  normalizeSiteUrl,
} from './src/config/seo.js';

const clientRoot = path.dirname(fileURLToPath(import.meta.url));

// Proxy /api và /uploads sang Express ở cổng 5000 để dev không vướng CORS.
const proxy = {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  },
  '/uploads': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  },
};

/**
 * Khi có `VITE_SITE_URL`, sinh `sitemap.xml` lúc build và thêm dòng `Sitemap:`
 * vào `robots.txt` đã copy từ `public/`. Chưa có tên miền chính thức thì không
 * sinh sitemap/canonical giả.
 */
function seoFilesPlugin(siteUrl) {
  let outDir = '';

  return {
    name: 'seo-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.isAbsolute(config.build.outDir)
        ? config.build.outDir
        : path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!siteUrl || !outDir) return;

      const sitemap = buildSitemapXml(siteUrl, PUBLIC_ROUTE_PATHS);
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);

      const robotsPath = path.join(outDir, 'robots.txt');
      if (!fs.existsSync(robotsPath)) return;

      const current = fs.readFileSync(robotsPath, 'utf8');
      if (/^Sitemap:/m.test(current)) return;

      const sitemapLine = `Sitemap: ${absoluteUrl(siteUrl, '/sitemap.xml')}`;
      fs.writeFileSync(robotsPath, `${current.trimEnd()}\n\n${sitemapLine}\n`);
    },
  };
}

/** Ở dev server, phục vụ `/sitemap.xml` khi đã cấu hình `VITE_SITE_URL`. */
function devSitemapPlugin(siteUrl) {
  return {
    name: 'dev-sitemap',
    apply: 'serve',
    configureServer(server) {
      if (!siteUrl) return;

      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/sitemap.xml') return next();

        response.setHeader('Content-Type', 'application/xml; charset=utf-8');
        response.end(buildSitemapXml(siteUrl, PUBLIC_ROUTE_PATHS));
      });
    },
  };
}

/** Ở preview (build tĩnh), chưa cấu hình URL thì trả 404 cho sitemap thay vì rơi về index.html. */
function sitemapPreviewPlugin(siteUrl) {
  return {
    name: 'sitemap-preview',
    apply: 'serve',
    configurePreviewServer(server) {
      if (siteUrl) return;

      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/sitemap.xml') return next();

        response.statusCode = 404;
        response.setHeader('Content-Type', 'text/plain; charset=utf-8');
        response.end('Chưa cấu hình VITE_SITE_URL — không có sitemap.xml.\n');
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, clientRoot, 'VITE_');
  const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL ?? env.VITE_SITE_URL);

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoFilesPlugin(siteUrl),
      devSitemapPlugin(siteUrl),
      sitemapPreviewPlugin(siteUrl),
    ],
    server: {
      port: 5173,
      proxy,
    },
    preview: {
      port: 4173,
      proxy,
    },
  };
});

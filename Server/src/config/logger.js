const fs = require('node:fs');
const path = require('node:path');
const winston = require('winston');

const env = require('./env');

// Thứ tự chuẩn của winston (càng nhỏ càng quan trọng).
const LOG_LEVELS = ['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'];
const DEFAULT_LEVEL = 'http';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB mỗi tệp
const MAX_FILES = 5; // giữ tối đa 5 tệp xoay vòng cho mỗi loại

/** Chuẩn hoá mức log từ env; giá trị lạ quay về mặc định. */
function normalizeLevel(value, fallback = DEFAULT_LEVEL) {
  const level = String(value || '')
    .trim()
    .toLowerCase();
  return LOG_LEVELS.includes(level) ? level : fallback;
}

/** Rút gọn Error thành object an toàn để ghi log (không kèm thuộc tính lạ). */
function serializeError(error) {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack };
  }
  if (error === null || error === undefined) return { message: String(error) };
  if (typeof error === 'object') {
    const message = error.message || JSON.stringify(error);
    return typeof message === 'string' ? { message } : { message: String(message) };
  }
  return { message: String(error) };
}

function formatMetaValue(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string') return /\s/.test(value) ? JSON.stringify(value) : value;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** In metadata gọn trên console: khoá=giá trị, bỏ giá trị rỗng. */
function formatMeta(meta) {
  const parts = Object.entries(meta)
    .map(([key, value]) => [key, formatMetaValue(value)])
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`);

  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

// Console: dễ đọc khi phát triển (tô màu nếu là terminal thật, không chèn mã màu khi pipe/redirect).
// File: mỗi dòng một JSON để tra bằng công cụ.
function createConsoleFormat() {
  const parts = [];
  if (process.stdout.isTTY) {
    parts.push(winston.format.colorize());
  }
  parts.push(
    winston.format.timestamp(),
    winston.format.printf((info) => {
      const { level, message, timestamp, stack, ...meta } = info;
      const line = `${timestamp} [${level}] ${message}${formatMeta(meta)}`;
      return stack ? `${line}\n${stack}` : line;
    }),
  );
  return winston.format.combine(...parts);
}

const consoleFormat = createConsoleFormat();
const fileFormat = winston.format.combine(winston.format.timestamp(), winston.format.json());

/**
 * Tạo logger winston (WBS 5.6).
 *
 * Mặc định:
 * - `NODE_ENV=test`: im lặng, không tạo file log (giống cách tắt morgan ở 3.4).
 * - Chạy thật: console (có màu) + `logs/combined.log` (mọi mức) + `logs/error.log` (chỉ error).
 * - File xoay vòng khi đạt 5 MB, giữ tối đa 5 tệp mỗi loại.
 */
function createLogger(options = {}) {
  const level = normalizeLevel(options.level ?? env.log.level);
  const silent = options.silent ?? env.nodeEnv === 'test';
  const useConsole = options.console ?? env.nodeEnv !== 'test';
  const useFiles = options.files ?? env.nodeEnv !== 'test';
  const dir = options.dir || env.log.dir;

  const transports = [];
  if (Array.isArray(options.transports)) {
    transports.push(...options.transports);
  } else if (!silent) {
    if (useConsole) {
      transports.push(new winston.transports.Console({ format: consoleFormat }));
    }

    if (useFiles) {
      fs.mkdirSync(dir, { recursive: true });
      const rotateOptions = {
        format: fileFormat,
        maxsize: MAX_FILE_SIZE,
        maxFiles: MAX_FILES,
        tailable: true,
      };

      transports.push(
        new winston.transports.File({
          ...rotateOptions,
          filename: path.join(dir, 'error.log'),
          level: 'error',
        }),
        new winston.transports.File({
          ...rotateOptions,
          filename: path.join(dir, 'combined.log'),
        }),
      );
    }
  }

  return winston.createLogger({
    level,
    silent: silent || transports.length === 0,
    transports,
  });
}

const logger = createLogger();

module.exports = {
  logger,
  createLogger,
  normalizeLevel,
  serializeError,
  LOG_LEVELS,
  DEFAULT_LEVEL,
};

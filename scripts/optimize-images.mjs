/**
 * Nén ảnh raster (JPG/JPEG/PNG/WebP) cho website theo ngưỡng WBS 6.4:
 * rộng tối đa 1600px và dung lượng tối đa 300KB/ảnh.
 *
 * Chạy tay, không tích hợp vào API upload:
 *   npm run optimize:images -- <tệp-hoặc-thư-mục> [--out <thư-mục>]
 *
 * Mặc định xuất WebP vào thư mục `optimized/` cạnh thư mục đầu vào (hoặc
 * `optimized-images/` khi truyền nhiều đường dẫn). Không ghi đè tệp gốc.
 */
import { statSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import sharp from 'sharp';

const RASTER_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const DEFAULT_MAX_WIDTH = 1600;
const DEFAULT_MAX_KB = 300;
const DEFAULT_QUALITY = 82;
const MIN_QUALITY = 35;
const MIN_WIDTH = 320;

function printHelp() {
  console.log(`Cách dùng:
  npm run optimize:images -- <tệp-hoặc-thư-mục...> [tuỳ chọn]

Tuỳ chọn:
  --out <thư-mục>     Thư mục xuất ảnh WebP (mặc định: optimized/ hoặc optimized-images/)
  --max-width <px>    Chiều rộng tối đa, mặc định ${DEFAULT_MAX_WIDTH}
  --max-kb <KB>       Dung lượng tối đa mỗi ảnh, mặc định ${DEFAULT_MAX_KB}
  --quality <1-100>   Chất lượng WebP ban đầu, mặc định ${DEFAULT_QUALITY}
  --help              Hiển thị trợ giúp

Ví dụ:
  npm run optimize:images -- Server/public/uploads --out Client/public/images/optimized
  npm run optimize:images -- anh-1.jpg anh-2.png --out anh-da-nen`);
}

function parseInteger(value, flag, { min, max }) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new Error(`${flag} cần số nguyên trong khoảng ${min}–${max}.`);
  }
  return number;
}

function parseArgs(argv) {
  const inputs = [];
  let outDir = null;
  let maxWidth = DEFAULT_MAX_WIDTH;
  let maxKb = DEFAULT_MAX_KB;
  let quality = DEFAULT_QUALITY;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }

    if (arg === '--out') {
      const value = argv[index + 1];
      if (!value) throw new Error('--out cần đường dẫn thư mục.');
      outDir = path.resolve(value);
      index += 1;
    } else if (arg === '--max-width') {
      maxWidth = parseInteger(argv[index + 1], '--max-width', {
        min: MIN_WIDTH,
        max: 10000,
      });
      index += 1;
    } else if (arg === '--max-kb') {
      maxKb = parseInteger(argv[index + 1], '--max-kb', { min: 50, max: 10000 });
      index += 1;
    } else if (arg === '--quality') {
      quality = parseInteger(argv[index + 1], '--quality', { min: 1, max: 100 });
      index += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Tuỳ chọn không hợp lệ: ${arg}`);
    } else {
      inputs.push(path.resolve(arg));
    }
  }

  if (inputs.length === 0) {
    throw new Error('Cần ít nhất một tệp hoặc thư mục ảnh đầu vào. Dùng --help để xem hướng dẫn.');
  }

  if (!outDir) {
    const first = statSync(inputs[0]);
    outDir = first.isDirectory()
      ? path.join(inputs[0], 'optimized')
      : inputs.length === 1
        ? path.join(path.dirname(inputs[0]), 'optimized')
        : path.resolve('optimized-images');
  }

  return { inputs, outDir, maxWidth, maxKb, quality };
}

function canonicalPath(target) {
  const resolved = path.resolve(target);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function isInside(parent, candidate) {
  const relative = path.relative(canonicalPath(parent), canonicalPath(candidate));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

async function collectFromDirectory(directory, rootDirectory, prefix, outDir, files) {
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (isInside(outDir, fullPath)) continue;
      await collectFromDirectory(fullPath, rootDirectory, prefix, outDir, files);
      continue;
    }
    if (!entry.isFile()) continue;

    const extension = path.extname(entry.name).toLowerCase();
    if (!RASTER_EXTENSIONS.has(extension)) continue;

    const relative = path.join(prefix, path.relative(rootDirectory, fullPath));
    const withoutExtension = relative.slice(0, -extension.length);
    files.push({
      inputPath: fullPath,
      outputPath: path.join(outDir, `${withoutExtension}.webp`),
      relative,
    });
  }
}

async function collectImages(inputs, outDir) {
  const files = [];

  for (const input of inputs) {
    const stats = await fs.stat(input);

    if (stats.isDirectory()) {
      const prefix = inputs.length > 1 ? path.basename(input) : '';
      await collectFromDirectory(input, input, prefix, outDir, files);
    } else if (stats.isFile()) {
      const extension = path.extname(input).toLowerCase();
      if (!RASTER_EXTENSIONS.has(extension)) {
        throw new Error(`Định dạng không hỗ trợ: ${path.basename(input)} (chỉ JPG/PNG/WebP).`);
      }
      const relative = path.basename(input);
      files.push({
        inputPath: input,
        outputPath: path.join(outDir, path.basename(input, extension) + '.webp'),
        relative,
      });
    } else {
      throw new Error(`Đầu vào không hợp lệ: ${input}`);
    }
  }

  const seenOutputs = new Set();
  for (const file of files) {
    const outputKey = canonicalPath(file.outputPath);
    if (outputKey === canonicalPath(file.inputPath)) {
      throw new Error(`Tệp xuất trùng tệp gốc (${file.relative}). Hãy chọn thư mục --out khác.`);
    }
    if (seenOutputs.has(outputKey)) {
      throw new Error(`Trùng tên tệp xuất: ${file.relative}. Hãy tách thư mục đầu vào.`);
    }
    seenOutputs.add(outputKey);
  }

  return files;
}

async function optimizeImage(file, { maxWidth, maxBytes, initialQuality }) {
  const inputBuffer = await fs.readFile(file.inputPath);
  const metadata = await sharp(inputBuffer).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error(`Không đọc được kích thước ảnh: ${file.relative}`);
  }

  let width = Math.min(metadata.width, maxWidth);
  let quality = initialQuality;
  let lastResult = null;

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const result = await sharp(inputBuffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    lastResult = { data: result.data, info: result.info, quality, width };

    if (result.data.length <= maxBytes) {
      return lastResult;
    }

    if (quality > MIN_QUALITY) {
      quality = Math.max(MIN_QUALITY, quality - 8);
    } else if (width > MIN_WIDTH) {
      width = Math.max(MIN_WIDTH, Math.round(width * 0.85));
      quality = initialQuality;
    } else {
      break;
    }
  }

  const remaining = lastResult ? Math.round(lastResult.data.length / 1024) : '?';
  throw new Error(
    `Không thể nén ${file.relative} xuống ≤ ${Math.round(maxBytes / 1024)}KB (còn ${remaining}KB).`,
  );
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const files = await collectImages(options.inputs, options.outDir);
  if (files.length === 0) {
    throw new Error('Không tìm thấy ảnh JPG/PNG/WebP nào để xử lý.');
  }

  const maxBytes = options.maxKb * 1024;
  let processed = 0;

  for (const file of files) {
    const original = await sharp(file.inputPath).metadata();
    const originalSize = (await fs.stat(file.inputPath)).size;
    const optimized = await optimizeImage(file, {
      maxWidth: options.maxWidth,
      maxBytes,
      initialQuality: options.quality,
    });

    if (optimized.info.width > options.maxWidth) {
      throw new Error(`Ảnh xuất vẫn rộng hơn ${options.maxWidth}px: ${file.relative}`);
    }
    if (optimized.data.length > maxBytes) {
      throw new Error(`Ảnh xuất vẫn vượt ${options.maxKb}KB: ${file.relative}`);
    }

    await fs.mkdir(path.dirname(file.outputPath), { recursive: true });
    await fs.writeFile(file.outputPath, optimized.data);

    const savedPercent =
      originalSize > 0
        ? Math.max(0, Math.round((1 - optimized.data.length / originalSize) * 100))
        : 0;

    processed += 1;
    console.log(
      `- ${file.relative}: ${(originalSize / 1024).toFixed(1)}KB (${original.width}×${original.height}) → ${(optimized.data.length / 1024).toFixed(1)}KB (${optimized.info.width}×${optimized.info.height}, WebP q=${optimized.quality}, giảm ${savedPercent}%)`,
    );
  }

  console.log(
    `\nĐã xử lý ${processed} ảnh → ${options.outDir}. Tất cả đạt rộng ≤ ${options.maxWidth}px và dung lượng ≤ ${options.maxKb}KB.`,
  );
}

main().catch((error) => {
  console.error(`Lỗi: ${error.message}`);
  process.exitCode = 1;
});

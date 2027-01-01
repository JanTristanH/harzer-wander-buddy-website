#!/usr/bin/env node
/**
 * Generate and verify WebP (256px wide by default; run once per width) preview variants for all stampbox images
 * in the built static site without modifying originals or checking in binaries.
 *
 * Output layout:
 *   <site>/assets/images/stampboxes/w<width>/<relative-path-including-extension>.webp
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const DEFAULT_WIDTH = 256;
const DEFAULT_QUALITY = 75;
const CONCURRENCY = 8;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

function parseArgs(argv) {
  const args = {
    site: '_site',
    width: DEFAULT_WIDTH,
    quality: DEFAULT_QUALITY,
    sharpFrom: '.app-source/app/package.json',
    checkOnly: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--site') {
      args.site = argv[++i];
    } else if (arg === '--width') {
      args.width = Number.parseInt(argv[++i], 10);
    } else if (arg === '--quality') {
      args.quality = Number.parseInt(argv[++i], 10);
    } else if (arg === '--sharp-from') {
      args.sharpFrom = argv[++i];
    } else if (arg === '--check-only') {
      args.checkOnly = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!args.site) {
    throw new Error('--site must not be empty');
  }
  if (!Number.isInteger(args.width) || args.width <= 0) {
    throw new Error(`Invalid --width: ${args.width}`);
  }
  if (!Number.isInteger(args.quality) || args.quality < 1 || args.quality > 100) {
    throw new Error(`Invalid --quality: ${args.quality}`);
  }

  return args;
}

function loadSharp(sharpFrom) {
  const candidates = [];
  if (sharpFrom) {
    candidates.push(path.resolve(sharpFrom));
  }
  candidates.push(import.meta.url);

  for (const candidate of candidates) {
    try {
      const req = createRequire(candidate);
      return req('sharp');
    } catch {
      // Try next resolution root.
    }
  }

  throw new Error(
    `Could not load "sharp" (checked ${sharpFrom || 'default resolution'}). Install app dependencies first or pass --sharp-from.`
  );
}

async function collectFiles(dir, { skipDirs = null, filterExt = null } = {}) {
  const results = [];

  async function walk(currentDir, relativePrefix) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      if (entry.name.startsWith('.')) {
        continue;
      }
      const absPath = path.join(currentDir, entry.name);
      const relPosix = relativePrefix ? `${relativePrefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        if (!relativePrefix && skipDirs?.test(entry.name)) {
          continue;
        }
        await walk(absPath, relPosix);
      } else if (entry.isFile()) {
        if (filterExt && !filterExt.has(path.extname(entry.name).toLowerCase())) {
          continue;
        }
        results.push({ absPath, relPosix });
      }
    }
  }

  await walk(dir, '');
  return results;
}

async function runPool(items, concurrency, worker) {
  let index = 0;
  async function next() {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
}

function getOrientedWidth(meta) {
  if (!meta.width || !meta.height) {
    throw new Error('Image metadata missing width or height');
  }
  return meta.orientation && meta.orientation >= 5 && meta.orientation <= 8
    ? meta.height
    : meta.width;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const sharp = loadSharp(args.sharpFrom);
  const stampboxesDir = path.resolve(args.site, 'assets/images/stampboxes');
  const variantDirName = `w${args.width}`;
  const variantsRoot = path.join(stampboxesDir, variantDirName);

  const originals = await collectFiles(stampboxesDir, {
    // Variants of any width, including those of an earlier run.
    skipDirs: /^w\d+$/,
    filterExt: IMAGE_EXTENSIONS,
  });

  if (originals.length === 0) {
    throw new Error(`No stampbox images found in ${stampboxesDir}`);
  }

  if (!args.checkOnly) {
    await fs.rm(variantsRoot, { recursive: true, force: true });
    await runPool(originals, CONCURRENCY, async ({ absPath, relPosix }) => {
      const targetPath = path.join(variantsRoot, ...relPosix.split('/')) + '.webp';
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      // Some legacy JPEG originals (e.g. 58-pferdchen.jpg) lack a clean EOI marker;
      // decode them like browsers while keeping strict verification on generated WebPs.
      await sharp(absPath, { failOn: 'none' })
        .rotate()
        .resize({ width: args.width, withoutEnlargement: true })
        .webp({ quality: args.quality })
        .toFile(targetPath);
    });
  }

  const expectedVariants = new Set(originals.map(({ relPosix }) => `${relPosix}.webp`));
  const actualVariants = await collectFiles(variantsRoot);
  const actualVariantSet = new Set(actualVariants.map(({ relPosix }) => relPosix));

  const missing = [...expectedVariants].filter((rel) => !actualVariantSet.has(rel));
  const orphans = [...actualVariantSet].filter((rel) => !expectedVariants.has(rel));
  if (missing.length > 0) {
    throw new Error(`Missing ${missing.length} variant(s): ${missing.slice(0, 5).join(', ')}`);
  }
  if (orphans.length > 0) {
    throw new Error(`Unexpected ${orphans.length} orphan variant(s): ${orphans.slice(0, 5).join(', ')}`);
  }

  let totalOriginalBytes = 0;
  let totalVariantBytes = 0;

  await runPool(originals, CONCURRENCY, async ({ absPath, relPosix }) => {
    const variantPath = path.join(variantsRoot, ...relPosix.split('/')) + '.webp';
    const [origStat, varStat, origMeta, varMeta] = await Promise.all([
      fs.stat(absPath),
      fs.stat(variantPath),
      sharp(absPath, { failOn: 'none' }).metadata(),
      sharp(variantPath).metadata(),
    ]);

    if (varStat.size <= 0) {
      throw new Error(`Empty variant: ${relPosix}.webp`);
    }
    if (varMeta.format !== 'webp') {
      throw new Error(`Expected WebP for ${relPosix}.webp, got ${varMeta.format}`);
    }
    const orientedWidth = getOrientedWidth(origMeta);
    const expectedWidth = Math.min(args.width, orientedWidth);
    if (!varMeta.width || !varMeta.height || varMeta.width !== expectedWidth) {
      throw new Error(
        `Unexpected dimensions for ${relPosix}.webp: got ${varMeta.width}x${varMeta.height}, expected width ${expectedWidth}`
      );
    }

    totalOriginalBytes += origStat.size;
    totalVariantBytes += varStat.size;
  });

  const origMb = (totalOriginalBytes / (1024 * 1024)).toFixed(2);
  const varMb = (totalVariantBytes / (1024 * 1024)).toFixed(2);
  const savingsPct = (((totalOriginalBytes - totalVariantBytes) / totalOriginalBytes) * 100).toFixed(1);
  console.log(
    `Verified ${originals.length} stampbox ${variantDirName} WebP variants: ${origMb} MB -> ${varMb} MB (-${savingsPct}%).`
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

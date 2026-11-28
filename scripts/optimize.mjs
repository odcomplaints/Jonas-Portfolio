// Erzeugt Web-Versionen aus den Originalen.
//   originals/<pfad>/bild.png  -> src/<pfad>/bild.webp   (max. 2000 px, thumbnail.* max. 1200 px)
// Bilder, die direkt in src/content/projects/<slug>/ liegen (png/jpg …), werden vorher nach originals/ verschoben.
//   originals/<pfad>/modell.glb -> src/<pfad>/modell.glb (Meshopt + WebP-Texturen)
// Bereits aktuelle Ausgaben werden übersprungen. `--force` erzwingt alles neu.
import { readdir, stat, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, resample, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'originals');
const OUT_DIR = path.join(ROOT, 'src');
const force = process.argv.includes('--force');

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.tif', '.tiff', '.heic']);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const mtime = async (file) => {
  try { return (await stat(file)).mtimeMs; } catch { return 0; }
};

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function optimizeImage(input, output) {
  const max = /^thumbnail\b/i.test(path.basename(input)) ? 1200 : 2000;
  await sharp(input)
    .rotate()
    .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(output);
}

let io;
async function optimizeModel(input, output) {
  if (!io) {
    await MeshoptEncoder.ready;
    await MeshoptDecoder.ready;
    io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  }
  const doc = await io.read(input);
  await doc.transform(
    dedup(),
    prune(),
    weld(),
    resample(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' })
  );
  await io.write(output, doc);
}

// Neue Bilder, die direkt in einen Projektordner gelegt wurden, wandern nach originals/
const PROJECTS_DIR = path.join(OUT_DIR, 'content', 'projects');
try {
  for await (const file of walk(PROJECTS_DIR)) {
    if (!IMAGE_EXT.has(path.extname(file).toLowerCase())) continue;
    const target = path.join(SRC_DIR, path.relative(OUT_DIR, file));
    await mkdir(path.dirname(target), { recursive: true });
    await rename(file, target);
    console.log(`→ ${path.relative(ROOT, file)} nach originals/ verschoben`);
  }
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
}

let done = 0, skipped = 0, before = 0, after = 0;
try {
  await stat(SRC_DIR);
} catch {
  console.log('Kein Ordner "originals/" gefunden – nichts zu tun.');
  process.exit(0);
}

for await (const input of walk(SRC_DIR)) {
  const rel = path.relative(SRC_DIR, input);
  if (rel.startsWith('alt-projekte')) continue; // Archiv der alten Projektinhalte
  const ext = path.extname(input).toLowerCase();
  let output;
  if (IMAGE_EXT.has(ext)) output = path.join(OUT_DIR, rel.slice(0, -ext.length) + '.webp');
  else if (ext === '.glb') output = path.join(OUT_DIR, rel);
  else continue;

  if (!force && (await mtime(output)) >= (await mtime(input))) { skipped++; continue; }

  await mkdir(path.dirname(output), { recursive: true });
  try {
    if (ext === '.glb') await optimizeModel(input, output);
    else await optimizeImage(input, output);
  } catch (err) {
    console.error(`✗ ${rel}: ${err.message}`);
    continue;
  }
  const a = (await stat(input)).size, b = (await stat(output)).size;
  before += a; after += b; done++;
  console.log(`✓ ${rel}  ${mb(a)} → ${mb(b)}`);
}

console.log(`\n${done} optimiert, ${skipped} unverändert übersprungen.` + (done ? `  ${mb(before)} → ${mb(after)}` : ''));

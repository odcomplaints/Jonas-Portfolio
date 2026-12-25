// Neue Fotos aufnehmen: npm run photos -- <Ordner oder einzelne Bilder>
// Dreht sie richtig, entfernt alle Metadaten (auch den Aufnahmeort), speichert zwei Größen nach public/photos/
// und trägt die Maße in src/photos.json ein. Beschriftung und Reihenfolge stehen in src/photos.js.
import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const OUT = 'public/photos', DATA = 'src/photos.json', OK = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const args = process.argv.slice(2);
if (!args.length) { console.log('So geht es: npm run photos -- <Ordner oder Bilder>'); process.exit(1); }

const files = [];
for (const a of args) (await stat(a)).isDirectory() ? files.push(...(await readdir(a)).sort().map((f) => join(a, f))) : files.push(a);
const slug = (f) => basename(f, extname(f)).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

await mkdir(OUT, { recursive: true });
const sizes = JSON.parse(await readFile(DATA, 'utf8').catch(() => '{}'));
for (const f of files) {
  if (!OK.test(f)) { console.log(`übersprungen: ${f}`); continue; }
  const id = slug(f), up = sharp(f).rotate();
  const big = await up.clone().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(`${OUT}/${id}.webp`);
  await up.clone().resize(1100, 1100, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(`${OUT}/${id}-s.webp`);
  sizes[id] = [big.width, big.height];
  console.log(`${id}  ${big.width}×${big.height}  ${Math.round(big.size / 1024)} KB`);
}
await writeFile(DATA, JSON.stringify(sizes, null, 1) + '\n');

// Fotografie-Seite (#fotografie). Neue Bilder: npm run photos -- <Ordner>, danach erscheinen sie von selbst am Ende der letzten Serie.
// Hier stehen Reihenfolge, Bildtexte und Serien. Eine Serie kann zusätzlich title und text haben, beides als [Deutsch, Englisch].
import SIZES from './photos.json';

export const PHOTOS_ID = 'fotografie';
const SERIES = [
  {
    photos: [
      { id: 'kran', cap: ['Kran vor dem Abendhimmel', 'Crane against the evening sky'] },
      { id: 'bahnhof', cap: ['Zwei rote Züge in der Bahnhofshalle', 'Two red trains in the station hall'] },
      { id: 'graffiti', cap: ['Tags an Wand und Decke', 'Tags on wall and ceiling'] },
      { id: 'holzsteg', cap: ['Holzsteg durch den Birkenwald', 'Boardwalk through the birch forest'] },
      { id: 'figuren', cap: ['Zwei Figuren vor der tiefen Sonne', 'Two figures in front of the low sun'] },
    ],
  },
];

const listed = new Set(SERIES.flatMap((s) => s.photos.map((p) => p.id)));
const extra = Object.keys(SIZES).filter((id) => !listed.has(id)).map((id) => ({ id }));
const sized = (p) => ({ ...p, w: SIZES[p.id][0], h: SIZES[p.id][1] });
/** Alle Serien mit Bildmaßen, noch nicht einsortierte Bilder hängen hinten dran. */
export const series = SERIES.map((s, i) => ({ ...s, photos: [...s.photos.filter((p) => SIZES[p.id]), ...(i === SERIES.length - 1 ? extra : [])].map(sized) }));

/** Verteilt Bilder auf Zeilen, die zusammen die volle Breite füllen, ohne ein Bild zu beschneiden. */
export function rows(photos, want) {
  const out = []; let row = [], sum = 0;
  for (const p of photos) { row.push(p); sum += p.w / p.h; if (sum >= want) { out.push({ row, rest: 0 }); row = []; sum = 0; } }
  if (row.length) out.push({ row, rest: sum < want * 0.75 ? want - sum : 0 }); // eine kurze letzte Zeile bleibt so hoch wie die anderen
  return out;
}

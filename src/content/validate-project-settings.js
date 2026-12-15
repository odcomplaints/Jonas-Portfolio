const text = (value) => typeof value === 'string';
const imagePath = (value) => text(value) && (value === '' || /^\/admin-media\/[a-f0-9-]+\.(png|jpg|webp)$/.test(value));
const httpUrl = (value) => {
  if (!value) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
const projectUrl = (value) => {
  if (httpUrl(value)) return true;
  if (!value.startsWith('/') || value.startsWith('//')) return false;
  try {
    return new URL(value, 'https://portfolio.local').origin === 'https://portfolio.local';
  } catch {
    return false;
  }
};

export function validateProjectRecords(records) {
  if (!Array.isArray(records) || records.length > 200) return 'Ungültige Projektliste.';
  const ids = new Set();
  const titles = new Set();
  let visible = 0;
  for (const record of records) {
    if (!record || typeof record !== 'object' || !text(record.id) || !record.id || ids.has(record.id) ||
      !text(record.base) || typeof record.visible !== 'boolean' || typeof record.deleted !== 'boolean' && record.deleted !== undefined ||
      !text(record.title) || !record.title.trim() || !text(record.description) || !text(record.details) ||
      !text(record.link) || !projectUrl(record.link) || !text(record.video) || !httpUrl(record.video) ||
      !imagePath(record.image) || !['contain', 'cover'].includes(record.thumbnailFit) ||
      !Array.isArray(record.tags) || !record.tags.every(text) ||
      !Array.isArray(record.facts) || !record.facts.every((fact) => fact && text(fact.value) && text(fact.label)) ||
      !Array.isArray(record.features) || !record.features.every((feature) => feature && text(feature.title) && text(feature.text)) ||
      !Array.isArray(record.gallery) || !record.gallery.every((shot) => shot &&
        (shot.src === undefined || imagePath(shot.src)) &&
        (Number.isInteger(shot.baseIndex) && shot.baseIndex >= 0 || imagePath(shot.src) && shot.src !== '') &&
        text(shot.caption) && ['desktop', 'mobile'].includes(shot.device))) {
      return 'Ein Projekt enthält ungültige Angaben. Links müssen mit http:// oder https:// beginnen.';
    }
    ids.add(record.id);
    if (!record.deleted) {
      if (titles.has(record.title.trim().toLocaleLowerCase())) return 'Projekttitel müssen eindeutig sein.';
      titles.add(record.title.trim().toLocaleLowerCase());
      if (!record.base && !record.image) return 'Neue Projekte benötigen ein Thumbnail.';
      if (record.visible) visible++;
    }
  }
  if (visible > 42) return 'Im Spin-Menü können höchstens 42 Projekte sichtbar sein.';
  return '';
}

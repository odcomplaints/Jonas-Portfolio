// Liest alle Projekte aus src/content/projects/<slug>/.
//   content.md   Frontmatter (title, order, visible, tags, course, semester, team,
//                supervisors, link, thumbnailFit) + Lead-Text + "## Abschnitte"
//   thumbnail.*  Bild für Kugel, Grid und Karten
//   hero.*       optional, sonst wird das Thumbnail genommen
//   01.webp …    Bilder für die Abschnitte, im Text per ![Bildunterschrift](01.jpg)
//   gallery/*    alles darin landet in der Galerie
// Ein neuer Ordner mit content.md genügt für ein neues Projekt.

const texts = import.meta.glob('./projects/*/content.md', { query: '?raw', import: 'default', eager: true });
const media = import.meta.glob('./projects/*/**/*.{webp,svg,png,jpg,jpeg,gif,avif,mp4,webm,mov}', {
  query: '?url', import: 'default', eager: true
});

const parseValue = (raw) => {
  const value = raw.trim();
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith('[') && value.endsWith(']')) {
    return value.slice(1, -1).split(',').map((item) => parseValue(item)).filter((item) => item !== '');
  }
  if (/^".*"$/.test(value)) {
    try { return JSON.parse(value); } catch { /* fall through */ }
  }
  return value.replace(/^'(.*)'$/, '$1');
};

export function parseFrontmatter(source) {
  const match = source.replace(/^\s+/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: source };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([\w-]+):(.*)$/);
    if (pair) data[pair[1]] = parseValue(pair[2]);
  }
  return { data, body: match[2] };
}

const toList = (value) => (Array.isArray(value) ? value : value ? String(value).split(',').map((s) => s.trim()).filter(Boolean) : []);
const stem = (file) => file.replace(/\.[^./]+$/, '').toLowerCase();

// Splits the body into lead text and "## " sections; resolves image names against the folder
export function parseBody(body, resolve) {
  const parts = body.replace(/\r\n/g, '\n').split(/^##\s+/m);
  const lead = parts.shift().trim();
  const sections = parts.map((part) => {
    const [heading, ...rest] = part.split('\n');
    const blocks = rest.join('\n').trim().split(/\n\s*\n/).map((chunk) => chunk.trim()).filter(Boolean).map((chunk) => {
      const image = chunk.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (image) {
        const src = /^(https?:)?\//.test(image[2]) ? image[2] : resolve(image[2]);
        if (!src) return null;
        const kind = /youtube\.com|youtu\.be|vimeo\.com/.test(src) ? 'embed' : /\.(mp4|webm|mov)(\?|$)/i.test(src) ? 'video' : 'image';
        return { type: kind, src, caption: image[1] };
      }
      return { type: 'text', text: chunk };
    }).filter(Boolean);
    return { heading: heading.trim(), blocks };
  });
  return { lead, sections };
}

export function buildProject(slug, source, files) {
  const { data, body } = parseFrontmatter(source);
  const byStem = new Map(Object.entries(files).filter(([name]) => !name.includes('/')).map(([name, url]) => [stem(name), url]));
  const resolve = (name) => files[name] || byStem.get(stem(name));
  const { lead, sections } = parseBody(body, resolve);
  const thumbnail = byStem.get('thumbnail') || '';
  const gallery = Object.entries(files)
    .filter(([name]) => name.startsWith('gallery/'))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([name, src]) => ({ src, caption: '', type: /\.(mp4|webm|mov)$/i.test(name) ? 'video' : 'image' }));

  return {
    id: slug,
    slug,
    title: data.title || slug,
    order: typeof data.order === 'number' ? data.order : 999,
    visible: data.visible !== false,
    description: lead,
    tags: toList(data.tags),
    course: data.course || '',
    semester: data.semester || '',
    team: toList(data.team),
    supervisors: toList(data.supervisors),
    link: data.link || '',
    thumbnailFit: data.thumbnailFit === 'contain' ? 'contain' : 'cover',
    image: thumbnail,
    hero: byStem.get('hero') || thumbnail,
    sections,
    gallery
  };
}

const filesBySlug = {};
for (const [file, url] of Object.entries(media)) {
  const [, slug, rest] = file.match(/^\.\/projects\/([^/]+)\/(.+)$/);
  (filesBySlug[slug] ||= {})[rest] = url;
}

export const allProjects = Object.entries(texts)
  .map(([file, source]) => {
    const slug = file.split('/')[2];
    return buildProject(slug, source, filesBySlug[slug] || {});
  })
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

export const projects = allProjects.filter((project) => project.visible);

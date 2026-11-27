import { validateProjectRecords } from './validate-project-settings.js';

export function defaultRecord(project) {
  return {
    id: project.title,
    base: project.title,
    visible: true,
    title: project.title,
    description: project.description || '',
    details: project.details || '',
    link: project.link || '',
    video: project.video || '',
    tags: project.tags || [],
    facts: project.facts || [],
    features: project.features || [],
    image: '',
    thumbnailFit: project.thumbnailFit || 'cover',
    gallery: (project.gallery || []).map((shot, baseIndex) => ({
      baseIndex,
      caption: shot.caption || '',
      device: shot.device || 'desktop'
    }))
  };
}

export function mergeRecords(base, saved) {
  const defaults = base.map(defaultRecord);
  const error = validateProjectRecords(saved);
  if (error) throw new Error(`Projektverwaltung: ${error}`);
  const originals = new Map(base.map((project) => [project.title, project]));
  for (const record of saved) {
    if (record.base && (!originals.has(record.base) || record.id !== record.base)) {
      throw new Error(`Projektverwaltung: Ursprungsprojekt „${record.base}“ nicht gefunden.`);
    }
    if (record.gallery.some((shot) => shot.baseIndex !== undefined && !originals.get(record.base)?.gallery?.[shot.baseIndex])) {
      throw new Error(`Projektverwaltung: Ein Original-Galeriebild von „${record.title}“ fehlt.`);
    }
  }
  const savedIds = new Set(saved.map((record) => record.id));
  return [...saved, ...defaults.filter((record) => !savedIds.has(record.id))];
}

export function resolveProjects(base, records, includeHidden = false) {
  const byTitle = new Map(base.map((project) => [project.title, project]));
  return records.filter((record) => !record.deleted && (includeHidden || record.visible)).map((record) => {
    const original = byTitle.get(record.base) || {};
    return {
      ...original,
      id: record.id,
      layoutKey: original.title,
      title: record.title,
      description: record.description,
      details: record.details,
      link: record.link,
      video: record.video,
      tags: record.tags,
      facts: record.facts,
      features: record.features,
      image: record.image || original.image,
      thumbnailFit: record.thumbnailFit,
      gallery: record.gallery.map((shot) => ({
        src: shot.src || original.gallery?.[shot.baseIndex]?.src,
        caption: shot.caption,
        ...(shot.device === 'mobile' ? { device: 'mobile' } : {})
      }))
    };
  });
}

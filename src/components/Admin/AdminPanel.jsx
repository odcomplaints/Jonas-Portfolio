import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ProjectDetail from '../ProjectDetail/ProjectDetail';
import { baseProjects } from '../../content/project-settings';
import { mergeRecords, resolveProjects } from '../../content/project-model';
import { validateProjectRecords } from '../../content/validate-project-settings';
import './AdminPanel.css';

async function request(path, options) {
  const response = await fetch(`/__admin/${path}`, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Die Anfrage ist fehlgeschlagen.');
  return result;
}

const newRecord = () => ({
  id: crypto.randomUUID(), base: '', visible: false, title: 'Neues Projekt',
  description: '', details: '', link: '', video: '', tags: [], facts: [], features: [],
  image: '', thumbnailFit: 'cover', gallery: []
});

function ListEditor({ title, items, fields, onChange }) {
  const update = (index, key, value) => onChange(items.map((item, i) => i === index ? { ...item, [key]: value } : item));
  return (
    <section className="admin-subsection">
      <div className="admin-section-heading"><h3>{title}</h3>
        <button type="button" onClick={() => onChange([...items, Object.fromEntries(fields.map((field) => [field.key, '']))])}>+ Hinzufügen</button>
      </div>
      {items.map((item, index) => (
        <div className="admin-list-row" key={index}>
          {fields.map((field) => (
            <label key={field.key}>{field.label}
              {field.multiline
                ? <textarea value={item[field.key]} onChange={(event) => update(index, field.key, event.target.value)} />
                : <input value={item[field.key]} onChange={(event) => update(index, field.key, event.target.value)} />}
            </label>
          ))}
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label={`${title} ${index + 1} entfernen`}>Entfernen</button>
        </div>
      ))}
    </section>
  );
}

export default function AdminPanel() {
  const [records, setRecords] = useState([]);
  const [version, setVersion] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [dirty, setDirty] = useState(false);
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    request('settings').then((result) => {
      if (!active) return;
      const merged = mergeRecords(baseProjects, result.records);
      setRecords(merged);
      setSelectedId(merged.find((record) => !record.deleted)?.id || '');
      setVersion(result.version);
      setReady(true);
    }).catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const warn = (event) => {
      if (dirty && !saving.current) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const selected = records.find((record) => record.id === selectedId && !record.deleted);
  const resolved = useMemo(() => resolveProjects(baseProjects, records, true), [records]);
  const visibleProjects = useMemo(() => resolveProjects(baseProjects, records), [records]);
  const project = resolved.find((item) => item.id === selectedId);
  const filtered = records.filter((record) => !record.deleted &&
    (filter === 'all' || (filter === 'visible' ? record.visible : !record.visible)) &&
    `${record.title} ${record.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  const total = records.filter((record) => !record.deleted);
  const changeRecords = (next) => { setRecords(next); setDirty(true); setMessage(''); };
  const update = (patch) => changeRecords(records.map((record) => record.id === selectedId ? { ...record, ...patch } : record));
  const move = (id, direction) => {
    const index = records.findIndex((record) => record.id === id);
    let target = index + direction;
    while (target >= 0 && target < records.length && records[target].deleted) target += direction;
    if (target < 0 || target >= records.length) return;
    const next = [...records];
    [next[index], next[target]] = [next[target], next[index]];
    changeRecords(next);
  };
  const add = () => {
    const record = newRecord();
    let suffix = 2;
    while (total.some((item) => item.title.toLowerCase() === record.title.toLowerCase())) record.title = `Neues Projekt ${suffix++}`;
    changeRecords([...records, record]);
    setSelectedId(record.id);
    setFilter('all');
    setQuery('');
  };
  const remove = () => {
    if (!selected || !window.confirm(`„${selected.title}“ wirklich entfernen? Die Änderung wird erst beim Speichern übernommen.`)) return;
    const next = selected.base
      ? records.map((record) => record.id === selectedId ? { ...record, deleted: true } : record)
      : records.filter((record) => record.id !== selectedId);
    changeRecords(next);
    setSelectedId(next.find((record) => !record.deleted)?.id || '');
  };
  const save = async () => {
    const validation = validateProjectRecords(records);
    if (validation) { setError(validation); return; }
    setBusy(true); setError(''); setMessage(''); saving.current = true;
    try {
      const result = await request('settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records, version })
      });
      setVersion(result.version);
      setDirty(false);
      setMessage('Gespeichert. Für die Veröffentlichung die Website neu bauen und deployen.');
    } catch (err) { setError(err.message); }
    finally { saving.current = false; setBusy(false); }
  };
  const upload = async (file, onUploaded) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Nur PNG, JPEG oder WebP bis 5 MB sind erlaubt.');
      return;
    }
    setBusy(true); setError('');
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = () => reject(new Error('Die Bilddatei konnte nicht gelesen werden.'));
        reader.readAsDataURL(file);
      });
      const result = await request('upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
      onUploaded(result.src);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const updateGallery = (index, patch) => update({ gallery: selected.gallery.map((shot, i) => i === index ? { ...shot, ...patch } : shot) });
  const moveGallery = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= selected.gallery.length) return;
    const gallery = [...selected.gallery];
    [gallery[index], gallery[target]] = [gallery[target], gallery[index]];
    update({ gallery });
  };

  return (
    <main className="admin">
      <header className="admin-header">
        <div><span className="admin-kicker">PORTFOLIO / LOKAL</span><h1>Projektverwaltung</h1>
          <p>Änderungen werden lokal gespeichert und nach dem nächsten Build veröffentlicht.</p></div>
        <div className="admin-actions">
          <a href="/">Zur Website</a>
          <button type="button" onClick={save} disabled={!ready || !dirty || busy}>Änderungen speichern</button>
        </div>
      </header>
      <div className="admin-status" aria-live="polite">
        {error && <p className="admin-error" role="alert">{error}</p>}
        {message && <p>{message}</p>}
        {dirty && <p>Ungespeicherte Änderungen</p>}
      </div>
      {ready && <fieldset className="admin-layout" disabled={busy}>
        <aside className="admin-sidebar">
          <div className="admin-section-heading"><h2>Projekte <span>{total.length}</span></h2><button type="button" onClick={add} disabled={busy}>+ Neu</button></div>
          <label>Suche<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Titel oder Tag" /></label>
          <label>Status<select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Alle Projekte</option><option value="visible">Sichtbar</option><option value="hidden">Ausgeblendet</option>
          </select></label>
          <div className="admin-project-list">
            {filtered.map((record) => (
              <div className={`admin-project-row${selectedId === record.id ? ' is-selected' : ''}`} key={record.id}>
                <button type="button" className="admin-project-select" onClick={() => setSelectedId(record.id)}>
                  <strong>{record.title}</strong><span>{record.visible ? 'Sichtbar' : 'Ausgeblendet'}</span>
                </button>
                <div className="admin-move">
                  <button type="button" aria-label={`${record.title} nach oben`} onClick={() => move(record.id, -1)} disabled={busy || total[0]?.id === record.id}>↑</button>
                  <button type="button" aria-label={`${record.title} nach unten`} onClick={() => move(record.id, 1)} disabled={busy || total.at(-1)?.id === record.id}>↓</button>
                </div>
              </div>
            ))}
            {!filtered.length && <p>Keine Projekte gefunden.</p>}
          </div>
        </aside>
        {selected && project ? <article className="admin-editor">
          <div className="admin-section-heading admin-editor-heading">
            <div><span className="admin-kicker">PROJEKT BEARBEITEN</span><h2>{selected.title}</h2></div>
            <div className="admin-actions"><button type="button" onClick={() => setPreview(project)}>Vorschau</button>
              <button type="button" className="admin-danger" onClick={remove} disabled={busy}>Entfernen</button></div>
          </div>
          <label className="admin-switch"><input type="checkbox" checked={selected.visible} onChange={(event) => update({ visible: event.target.checked })} /> Auf der Website sichtbar</label>
          <div className="admin-fields">
            <label>Titel<input value={selected.title} onChange={(event) => update({ title: event.target.value })} /></label>
            <label>Tags <small>durch Komma trennen</small><input value={selected.tags.join(', ')} onChange={(event) => update({ tags: event.target.value.split(',').map((tag) => tag.trimStart()) })} onBlur={() => update({ tags: selected.tags.map((tag) => tag.trim()).filter(Boolean) })} /></label>
            <label className="admin-wide">Kurzbeschreibung<textarea rows="3" value={selected.description} onChange={(event) => update({ description: event.target.value })} /></label>
            <label>Website-Link<input type="url" value={selected.link} onChange={(event) => update({ link: event.target.value })} placeholder="https://" /></label>
            <label>Video-Einbettung<input type="url" value={selected.video} onChange={(event) => update({ video: event.target.value })} placeholder="https://" /></label>
            <label className="admin-wide">Projektbeschreibung<textarea rows="9" value={selected.details} onChange={(event) => update({ details: event.target.value })} /></label>
          </div>
          <section className="admin-subsection">
            <h3>Thumbnail</h3>
            <div className="admin-thumbnail">
              {project.image ? <img src={project.image} alt={`Thumbnail ${selected.title}`} /> : <div className="admin-image-placeholder">Kein Bild</div>}
              <div><label className="admin-upload">Bild hochladen<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(event) => { upload(event.target.files[0], (src) => update({ image: src })); event.target.value = ''; }} /></label>
                {selected.base && selected.image && <button type="button" onClick={() => update({ image: '' })}>Original wiederherstellen</button>}
                <label>Darstellung<select value={selected.thumbnailFit} onChange={(event) => update({ thumbnailFit: event.target.value })}><option value="cover">Fläche füllen</option><option value="contain">Vollständig anzeigen</option></select></label>
                <small>PNG, JPEG oder WebP, max. 5 MB.</small>
              </div>
            </div>
          </section>
          <ListEditor title="Kennzahlen" items={selected.facts} fields={[{ key: 'value', label: 'Wert' }, { key: 'label', label: 'Beschreibung' }]} onChange={(facts) => update({ facts })} />
          <ListEditor title="Funktionen" items={selected.features} fields={[{ key: 'title', label: 'Titel' }, { key: 'text', label: 'Beschreibung', multiline: true }]} onChange={(features) => update({ features })} />
          <section className="admin-subsection">
            <div className="admin-section-heading"><h3>Galerie</h3><label className="admin-upload">+ Bild hochladen<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(event) => { upload(event.target.files[0], (src) => update({ gallery: [...selected.gallery, { src, caption: '', device: 'desktop' }] })); event.target.value = ''; }} /></label></div>
            {selected.gallery.map((shot, index) => (
              <div className="admin-gallery-row" key={`${shot.src || shot.baseIndex}-${index}`}>
                <img src={project.gallery[index]?.src} alt="" />
                <label>Bildunterschrift<input value={shot.caption} onChange={(event) => updateGallery(index, { caption: event.target.value })} /></label>
                <label>Format<select value={shot.device} onChange={(event) => updateGallery(index, { device: event.target.value })}><option value="desktop">Desktop</option><option value="mobile">Mobil</option></select></label>
                <div className="admin-actions">
                  <button type="button" aria-label={`Galeriebild ${index + 1} nach oben`} disabled={index === 0} onClick={() => moveGallery(index, -1)}>↑</button>
                  <button type="button" aria-label={`Galeriebild ${index + 1} nach unten`} disabled={index === selected.gallery.length - 1} onClick={() => moveGallery(index, 1)}>↓</button>
                  <button type="button" onClick={() => update({ gallery: selected.gallery.filter((_, i) => i !== index) })}>Entfernen</button>
                </div>
              </div>
            ))}
          </section>
        </article> : <div className="admin-editor"><p>Wähle ein Projekt aus oder erstelle ein neues.</p></div>}
      </fieldset>}
      {preview && createPortal(<div className="admin-preview"><div className="admin-preview-bar"><span>Vorschau · noch nicht veröffentlicht</span><button type="button" onClick={() => setPreview(null)}>Vorschau schließen</button></div>
        <ProjectDetail project={preview} relatedItems={visibleProjects} onBack={() => setPreview(null)} onSelectProject={(item) => setPreview(item)} /></div>, document.body)}
    </main>
  );
}

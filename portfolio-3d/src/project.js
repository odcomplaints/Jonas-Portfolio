// Projektseite: liegt als bildschirmfüllendes Fenster über der Startseite, Inhalte kommen aus cases.js.
import './project.css';
import { UI, PROJECTS, MORE } from './content.js';
import { CASES } from './cases.js';
import SIZES from './media.json';
import { PHOTOS_ID, series, rows } from './photos.js';
import { sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const BASE = import.meta.env.BASE_URL, ALL = [...PROJECTS, ...MORE];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14M11 4l6 6-6 6"/></svg>', PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="f" d="M4 2.500v11l9-5.500Z"/></svg>', CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14"/></svg>';
const page = Object.assign(document.createElement('dialog'), { id: 'project' }), box = Object.assign(document.createElement('dialog'), { id: 'lightbox' });
// Lenis hält die Startseite an, solange ein Fenster offen ist, und würde sonst auch hier Mausrad und Wischen schlucken
for (const d of [page, box]) d.setAttribute('data-lenis-prevent', '');
page.tabIndex = -1; document.body.append(page, box);
page.addEventListener('scroll', () => page.classList.toggle('past', page.scrollTop > page.querySelector('.head')?.offsetHeight - 60), { passive: true });

let lang = 'de', id = null, shots = [], undo = [];
const tx = (v) => (Array.isArray(v) ? v[lang === 'en' ? 1 : 0] : v);
const name = (p) => (lang === 'en' && p.titleEn) || p.title;
const light = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140; };
const url = (f, ext = 'webp') => `${BASE}projects/${id}/${f}.${ext}`;
const dim = (key) => { const s = SIZES[key]; return s ? `width="${s[0]}" height="${s[1]}"` : ''; };
const cap = (m) => (m.cap ? `<figcaption>${tx(m.cap)}</figcaption>` : '');

/* ---------- Bausteine ---------- */
function shot(m, eager) {
  const i = shots.push({ src: url(m.img), cap: m.cap }) - 1;
  return `<figure class="shot${m.fit ? ' whole' : ''}${m.fit === 'dark' ? ' dark' : ''}${m.frame ? ' ' + m.frame : ''}"><button type="button" data-shot="${i}" aria-label="${UI[lang].zoom}: ${tx(m.cap) || ''}">${m.frame ? '<i class="dots"></i>' : ''}<img src="${url(m.img)}" alt="${tx(m.cap) || ''}" ${dim(id + '/' + m.img)} ${eager ? '' : 'loading="lazy"'}></button>${cap(m)}</figure>`;
}
const watch = (m) => `<figure class="watch"><div class="case"><div class="face" data-live="${url('live/' + m.src, 'html')}">${m.video && !calm ? `<video src="${url(m.video, 'mp4')}" poster="${url(m.img)}" muted loop playsinline preload="none"></video>` : `<img src="${url(m.img)}" alt="" ${dim(id + '/' + m.img)}>`}<button type="button" class="btn go">${PLAY}${UI[lang].tryIt}</button></div></div>${cap(m)}</figure>`;
function media(m, eager) {
  if (m.pair) return `<div class="pair">${m.pair.map((q) => shot(q)).join('')}</div>`;
  if (m.grid) return `<div class="grid3">${m.grid.map((q) => shot(q)).join('')}</div>`;
  if (m.rail) return `<div class="film"><div class="strip" tabindex="0">${m.rail.map((q) => shot(q)).join('')}</div><div class="step"><button type="button" data-step="-1" aria-label="${UI[lang].prev}">${ARROW}</button><button type="button" data-step="1" aria-label="${UI[lang].next}">${ARROW}</button></div></div>`;
  if (m.phones) return `<div class="phones">${m.phones.map((q) => shot({ ...q, frame: 'phone' })).join('')}</div>`;
  if (m.live) return `<div class="watches">${m.live.map(watch).join('')}</div>`;
  if (m.app) return `<figure class="app"><div class="face" data-live="${BASE}projects/${id}/${m.app}"><img src="${url(m.img)}" alt="" ${dim(id + '/' + m.img)}><button type="button" class="btn go">${PLAY}${UI[lang].startApp}</button></div>${cap(m)}</figure>`;
  if (m.video) return `<figure class="shot"><video src="${url(m.video, 'mp4')}" poster="${url(m.poster)}" muted playsinline controls preload="none" ${dim(id + '/' + m.poster)}></video>${cap(m)}</figure>`;
  if (m.img) return shot(m, eager);
  if (m.demo) return `<figure class="demo"><div data-demo="${m.demo}"></div>${cap(m)}</figure>`;
  if (m.quote) return `<blockquote>${tx(m.quote)}</blockquote>`;
  if (m.list) return `<dl class="list">${m.list.map(([a, b]) => `<div><dt>${tx(a)}</dt><dd>${tx(b)}</dd></div>`).join('')}</dl>`;
  if (m.cards) return `<ul class="cards">${m.cards.map((c) => `<li>${tx(c)}</li>`).join('')}</ul>`;
  if (m.theses) return `<ol class="theses">${m.theses.map((c) => `<li>${tx(c)}</li>`).join('')}</ol>`;
  if (m.doDont) return `<div class="dodont">${m.doDont.map((l, i) => `<div class="${i ? 'no' : 'yes'}"><h4>${UI[lang][i ? 'dont' : 'does']}</h4><ul>${l.map((c) => `<li>${tx(c)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  return '';
}
const paras = (l) => (l || []).map((p) => `<p>${tx(p)}</p>`).join('');
const part = (s) => {
  const txt = tx(s.h) ? `<div class="txt"><h3>${tx(s.h)}</h3><div>${paras(s.t)}</div></div>` : '', after = s.after ? `<div class="txt"><i></i><div>${paras(s.after)}</div></div>` : '', m = (s.m || []).map((q) => media(q)).join('');
  return `<section class="part${s.side ? ' side' : ''}${txt ? '' : ' more'}">${txt}${s.side ? `<div class="col">${m}</div>` : m}${after}</section>`;
};

/* ---------- Fotografie ---------- */
const narrow = matchMedia('(max-width: 700px)');
narrow.addEventListener('change', () => { if (id === PHOTOS_ID) setLang(lang); });
function photo(p, wide, eager) {
  const src = `${BASE}photos/${p.id}`, i = shots.push({ src: src + '.webp', cap: p.cap }) - 1, r = p.w / p.h, s = Math.min(1, 1100 / Math.max(p.w, p.h));
  return `<button type="button" class="photo" data-shot="${i}" style="--r:${r.toFixed(4)}" aria-label="${UI[lang].zoom}${p.cap ? ': ' + tx(p.cap) : ''}"><img src="${src}-s.webp" srcset="${src}-s.webp ${Math.round(p.w * s)}w, ${src}.webp ${p.w}w" sizes="${Math.round((r / wide) * 88)}vw" width="${p.w}" height="${p.h}" alt="" ${eager ? '' : 'loading="lazy"'}></button>`;
}
function renderPhotos() {
  const t = UI[lang], want = narrow.matches ? 1.2 : 1.9;
  page.setAttribute('aria-label', t.photos); page.style.setProperty('--c', '#141315'); page.classList.add('on-dark');
  page.innerHTML = `${bar()}<header class="head"><div class="in"><h2>${t.photos}</h2></div></header>
  <div class="in wall">${series.map((s, n) => `<section>${s.title ? `<div class="txt"><h3>${tx(s.title)}</h3><div>${paras(s.text)}</div></div>` : ''}${rows(s.photos, want).map(({ row, rest }, k) => { const sum = row.reduce((a, p) => a + p.w / p.h, rest); return `<div class="row">${row.map((p) => photo(p, sum, !n && k < 2)).join('')}${rest ? `<i style="--r:${rest.toFixed(4)}"></i>` : ''}</div>`; }).join('')}</section>`).join('')}</div>`;
}

/* ---------- Seite ---------- */
const bar = () => `<div class="top"><button class="back" type="button">${ARROW}<span>${UI[lang].back}</span></button><button class="tongue" type="button" aria-label="${UI[lang].langLabel}">${UI[lang].lang}</button></div>`;
function render() {
  clean(); shots = []; page.classList.toggle('photos', id === PHOTOS_ID);
  if (id === PHOTOS_ID) renderPhotos(); else renderProject();
  wire();
}
function renderProject() {
  const p = ALL.find((q) => q.id === id), c = CASES[id], t = UI[lang], en = lang === 'en', nx = ALL.find((q) => q.id === c.related) || ALL[(ALL.indexOf(p) + 1) % ALL.length];
  const pic = (q, full) => `<img src="${BASE}projects/${q.id}.webp" alt="" ${dim(q.id)} class="${full ? 'full' : ''}">`;
  page.setAttribute('aria-label', name(p)); page.style.setProperty('--c', p.bg); page.classList.toggle('on-dark', !light(p.bg));
  page.innerHTML = `${bar()}
  <header class="head"><div class="in${c.hero.thumb && c.hero.full ? '' : ' split'}"><h2>${name(p)}</h2><div class="intro"><p class="lead">${tx(c.lead)}</p>
    <dl class="meta">${c.meta.map(([a, b]) => `<div><dt>${tx(a)}</dt><dd>${tx(b)}</dd></div>`).join('')}</dl>
    ${p.link || c.video ? `<div class="acts">${p.link ? `<a class="btn" href="${p.link}" target="_blank" rel="noopener">${t.open}</a>` : ''}${c.video ? `<a class="btn" href="${c.video}" target="_blank" rel="noopener">${t.video}</a>` : ''}</div>` : ''}</div>
    <div class="hero-media">${c.hero.thumb ? `<div class="thumb">${pic(p, c.hero.full)}</div>` : media(c.hero, true)}</div></div></header>
  <div class="in">
    ${p.facts.length ? `<dl class="nums">${p.facts.map((f) => `<div><dt>${(en && f[3]) || f[0]}</dt><dd>${en ? f[2] : f[1]}</dd></div>`).join('')}</dl>` : ''}
    ${c.parts.map(part).join('')}
    <ul class="tags">${p.tags.map((g) => `<li>${g}</li>`).join('')}</ul>
  </div>
  <button class="nextup${light(nx.bg) ? '' : ' on-dark'}" type="button" data-next="${nx.id}" style="--c:${nx.bg}"><span class="in"><span><small>${t.nextProject}</small><b>${name(nx)}</b><em>${tx([nx.de[0], nx.en[0]])}</em></span><span class="npic">${pic(nx)}</span></span></button>`;
}
function clean() { undo.forEach((f) => f()); undo = []; }
function wire() {
  // Videos laufen nur, solange man sie sieht. Startet man die Live-Version, ersetzt sie das Standbild.
  const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => (on ? v.play().catch(() => {}) : v.pause())), { root: page, threshold: 0.3 });
  $$('video[loop]', page).forEach((v) => io.observe(v)); undo.push(() => io.disconnect());
  if (!calm) {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); seen.unobserve(e.target); } }), { root: page, rootMargin: '0px 0px -8% 0px' });
    $$('.part,.nums,.nextup,.row', page).forEach((e) => { e.classList.add('rise'); seen.observe(e); }); undo.push(() => seen.disconnect());
  }
  const spots = $$('[data-demo]', page);
  if (spots.length) { let live = true; undo.push(() => (live = false)); import('./demos.js').then(({ DEMOS }) => { if (live) spots.forEach((e) => { const stop = DEMOS[e.dataset.demo](e, { lang, calm, root: page }); if (stop) undo.push(stop); }); }); }
}
page.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.matches('.back')) leave(); else if (b.matches('.tongue')) $('.lang').click();
  else if (b.dataset.next) goto(b.dataset.next); else if (b.dataset.shot) zoom(+b.dataset.shot);
  else if (b.dataset.step) { const s = b.closest('.film').firstElementChild, w = s.firstElementChild.offsetWidth; s.scrollBy({ left: b.dataset.step * (w + 20), behavior: calm ? 'auto' : 'smooth' }); }
  else if (b.matches('.go')) { const f = b.parentElement, i = document.createElement('iframe'); i.src = f.dataset.live; i.title = b.textContent; f.replaceChildren(i); f.classList.add('on'); sound.play('done', 0.7); }
});

/* ---------- Bilder groß ansehen ---------- */
let at = 0, x0 = null;
function zoom(i) {
  at = (i + shots.length) % shots.length; const s = shots[at], t = UI[lang];
  box.innerHTML = `<img src="${s.src}" alt=""><p>${tx(s.cap) || ''}<span>${at + 1} / ${shots.length}</span></p><button type="button" class="x" aria-label="${t.close}">${CROSS}</button>${shots.length > 1 ? `<button type="button" class="pv" aria-label="${t.prev}">${ARROW}</button><button type="button" class="nx" aria-label="${t.next}">${ARROW}</button>` : ''}`;
  if (!box.open) { box.showModal(); sound.play(id === PHOTOS_ID ? 'shutter' : 'open', 0.6); }
}
box.addEventListener('click', (e) => { if (e.target.closest('.pv')) zoom(at - 1); else if (e.target.closest('.nx')) zoom(at + 1); else if (e.target.tagName !== 'IMG') box.close(); });
box.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && shots.length > 1) { e.preventDefault(); zoom(at + d); } });
box.addEventListener('pointerdown', (e) => (x0 = e.clientX)); box.addEventListener('pointerup', (e) => { const d = e.clientX - (x0 ?? e.clientX); x0 = null; if (Math.abs(d) > 50 && shots.length > 1) zoom(at + (d < 0 ? 1 : -1)); });
box.addEventListener('close', () => $(`[data-shot="${at}"]`, page)?.focus({ preventScroll: true }));

/* ---------- Öffnen, wechseln, schließen ---------- */
// Die Adresse trägt die Projekt-ID (#od-complaints): So lässt sich jede Seite verlinken, und "Zurück" im Browser funktioniert.
const known = () => { const h = location.hash.slice(1); return CASES[h] || h === PHOTOS_ID ? h : null; };
let hooks = {}, from = null;
export const isOpen = () => page.open;
export function setLang(l) { lang = l; if (page.open) { const y = page.scrollTop; render(); page.scrollTop = y; } }
export function goto(next, rect) { from = rect || null; if (known() === next) open(next); else location.hash = next; }
function leave() { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } shut(); }
function shut() { if (!page.open) return; if (box.open) box.close(); page.close(); }
function open(next) {
  const swap = page.open; if (box.open) box.close(); id = next; render();
  if (!swap) { page.showModal(); hooks.open?.(); }
  page.focus({ preventScroll: true });
  page.scrollTop = 0; sound.play(swap ? 'whoosh' : 'open');
  if (calm) return;
  const r = from || { left: innerWidth * 0.3, right: innerWidth * 0.7, top: innerHeight, bottom: innerHeight };
  const clip = (a, b, c, d, q) => `inset(${Math.max(0, a)}px ${Math.max(0, b)}px ${Math.max(0, c)}px ${Math.max(0, d)}px round ${q}px)`;
  if (id === PHOTOS_ID && !swap) iris((r.left + r.right) / 2, (r.top + r.bottom) / 2);
  else page.animate({ clipPath: swap ? [`inset(100% 0 0 0 round 40px)`, 'inset(0 0 0 0 round 0px)'] : [clip(r.top, innerWidth - r.right, innerHeight - r.bottom, r.left, 28), clip(0, 0, 0, 0, 0)] }, { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)' });
  page.querySelector('.head .in').animate({ opacity: [0, 1], transform: ['translateY(40px)', 'none'] }, { duration: 700, delay: 180, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
}
/** Die Fotoseite geht auf wie eine Blende: ein Siebeneck, das sich beim Öffnen dreht. */
function iris(x, y) {
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / Math.cos(Math.PI / 7), N = 30;
  const clipPath = Array.from({ length: N + 1 }, (_, i) => { const k = i / N, q = far * k * k * k, a = k * 1.5; return `polygon(${Array.from({ length: 7 }, (_, j) => { const w = a + (j / 7) * Math.PI * 2; return `${(x + Math.cos(w) * q).toFixed(1)}px ${(y + Math.sin(w) * q).toFixed(1)}px`; }).join(',')})`; });
  page.animate({ clipPath }, { duration: 760, easing: 'linear' });
}
page.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
page.addEventListener('close', () => { clean(); page.innerHTML = ''; id = null; sound.play('close'); hooks.close?.(); if (known()) leave(); });
export function start(l, h) { lang = l; hooks = h; const sync = () => { const k = known(); if (k) { if (k !== id) open(k); } else shut(); }; addEventListener('hashchange', sync); sync(); }

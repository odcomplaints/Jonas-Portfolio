import '@fontsource-variable/gabarito';
import '@fontsource-variable/martian-mono';
import '@fontsource/permanent-marker/latin-400.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CONTACT, UI, CV, SKILLS, PROJECTS, MORE, SHIRTS } from './content.js';
import { GROUPS } from './three/stage.js';
import { createHero } from './three/hero.js';
import { createHolo } from './three/holo.js';
import { createContact } from './three/contact.js';
import { BEAT } from './three/hakken.js';
import { createActor, cardAt, scanAt } from './three/actor.js';
import { camo, wear, wearing } from './three/figure.js';
import { CLOSET } from './outfits.js';
import { sound } from './sound.js';
import * as project from './project.js';
import { createCabinet } from './cabinet.js';
import { PHOTOS_ID } from './photos.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const BASE = import.meta.env.BASE_URL;

/* ---------- Sprache und Inhalte ---------- */
let lang = 'de';
try { lang = localStorage.getItem('lang') || lang; } catch {}
if (!UI[lang]) lang = 'de';
const ICON = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  github: '<path d="M9 19c-4 1.2-4-2-6-2.4M15 21v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.9 5.4 3.2 5.4 3.2a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.6c0 4.6 2.7 5.7 5.500 6-.6.6-.6 1.2-.5 2V21"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.01"/>',
};
const FULL = new Set(['grill-me-skill', 'adipositas-agent', 'dieter-rams', 'verschlusssache', 'private-messenger-server']);
const PAD = { 'od-complaints': '6%', 'component-library': '7%', 'pi-hole-ad-block': '8%' };
const bg = (p) => `background:${p.bg};--p:${PAD[p.id] || 0}`;
const tile = (p) => `<button class="tile${FULL.has(p.id) ? ' full' : ''}" type="button" data-id="${p.id}"><span class="pic" style="${bg(p)}"><img src="${BASE}projects/${p.id}.webp" alt="" loading="lazy"></span><b>${p.title}</b><small>${p[lang][0]}</small></button>`;

function setText() {
  const t = UI[lang]; root.lang = lang;
  $$('[data-t]').forEach((e) => (e.textContent = t[e.dataset.t]));
  $$('[data-mail]').forEach((e) => (e.href = 'mailto:' + CONTACT.mail));
  label();
  $('.lang').textContent = t.lang; $('.lang').setAttribute('aria-label', t.langLabel);
  $('.mouse').setAttribute('aria-label', t.scroll); $('.up').setAttribute('aria-label', t.top);
  const say = (x) => x[lang] ?? x; $('#cv').innerHTML = CV.map(([when, what, where], i) => `<li style="--i:${i}"><span>${say(when)}</span><strong>${say(what)}</strong><small>${say(where)}</small></li>`).join('');
  $('#skills').innerHTML = SKILLS.map((s, i) => `<li style="--i:${i}">${s}</li>`).join('');
  $('#grid').innerHTML = PROJECTS.map(tile).join(''); $('#more').innerHTML = MORE.map(tile).join('');
  $('#toggle').textContent = $('#more').hidden ? t.more : t.less;
  $('#contact h2').innerHTML = t.contactTitle.join('<br>');
  $('#links').innerHTML = Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) => `<a href="${k === 'mail' ? 'mailto:' + v : v}" ${k === 'mail' ? '' : 'target="_blank" rel="noopener"'} aria-label="${k === 'mail' ? v : k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></a>`).join('');
  movePill(); project.setLang(lang);
}
$('.lang').onclick = () => { lang = lang === 'de' ? 'en' : 'de'; try { localStorage.setItem('lang', lang); } catch {} setText(); ScrollTrigger.refresh(); };

/* ---------- Ton ---------- */
const snd = $('.snd');
function label() { const b = $('.snd'); b.classList.toggle('on', sound.on); b.setAttribute('aria-pressed', sound.on); b.setAttribute('aria-label', UI[lang][sound.on ? 'soundOn' : 'soundOff']); }
async function setSound(on) { const p = sound.set(on); label(); await p; if (on) sound.play('done', 0.8); }
snd.onclick = () => setSound(!sound.on);
// Browser erlauben Ton erst nach einem Klick: Wer ihn beim letzten Besuch an hatte, bekommt ihn mit der ersten Berührung zurück
if (sound.wanted()) { const go = (e) => { removeEventListener('pointerdown', go); if (!sound.on && !e.target.closest?.('.snd')) setSound(true); }; addEventListener('pointerdown', go); }
const TAP = 'a,button';
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.(TAP); if (b && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) sound.play('hover', 1, 0.06); });
document.addEventListener('click', (e) => { const b = e.target.closest?.(TAP); if (b && !b.matches('.tile,.snd,.x')) sound.play('click'); });

/* ---------- Projektfenster ---------- */
const dlg = $('#detail'), X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14"/></svg>';
const show = (html) => { $('article', dlg).innerHTML = `<button class="x" type="button" aria-label="${UI[lang].close}">${X}</button>` + html; dlg.showModal(); sound.play('open'); dlg.scrollTop = 0; lenis?.stop(); };
dlg.addEventListener('close', () => { lenis?.start(); sound.play('close'); });
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
document.addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (b) project.goto(b.dataset.id, $('.pic', b).getBoundingClientRect()); });
const openProject = (id) => project.goto(id);
let cabinet = null;
/** Liegt gerade eine Projektseite über der Startseite oder ist jemand am Automaten? */
const covered = () => project.isOpen() || !!cabinet?.on || stages.hero?.z > 0;
/** Fotoseite, geht von der angeklickten Stelle aus auf. */
const openPhotos = (x, y) => project.goto(PHOTOS_ID, { left: x, right: x, top: y, bottom: y });
$('#photos').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); openPhotos((r.left + r.right) / 2, (r.top + r.bottom) / 2); };
/* ---------- Shirt-Fenster ---------- */
let shirtStage = null;
dlg.addEventListener('close', () => (shirtStage = null));
const pauseABit = () => new Promise((r) => setTimeout(r, 30)); // das alte Fenster erst ganz schließen lassen
async function openShirt(i) {
  const s = SHIRTS[i], t = UI[lang], shop = PROJECTS.find((p) => p.id === 'od-complaints'); if (dlg.open) { dlg.close(); await pauseABit(); }
  show(`<div class="shirt"><div class="view"><small>${t.drag}</small></div><div class="dtx"><h3>${s.title}</h3><p>${s[lang]}</p><p>${s.draft ? t.shirtDraft : t.shirtFrom}</p>
    ${SHIRTS.length > 1 ? `<div class="rail">${SHIRTS.map((q, k) => `<button type="button" data-shirt="${k}" aria-pressed="${k === i}">${q.title}</button>`).join('')}</div>` : ''}
    <div class="acts"><a class="btn" href="${shop.link}" target="_blank" rel="noopener">${t.shop}</a><button class="btn alt" type="button" data-put="${s.id}">${t.putOn}</button><button class="btn alt" type="button" data-more="${shop.id}">${t.about2}</button></div></div></div>`);
  const box = $('.shirt .view', dlg);
  try { const { showShirt } = await import('./three/shirtview.js'); const v = await showShirt(box, s); if (box.isConnected && dlg.open) shirtStage = v; }
  catch (e) { console.warn('3D-Ansicht nicht verfügbar', e); box.innerHTML = `<img src="${BASE}models/shirt_${s.id}.webp" alt="${s.title}">`; }
}
dlg.addEventListener('click', (e) => { const b = e.target.closest('[data-shirt],[data-more],[data-put]'); if (!b) return; if (b.dataset.put) { wear({ top: b.dataset.put }); slot = 'top'; dlg.close(); pauseABit().then(openOutfits); return; } if (b.dataset.more) { dlg.close(); pauseABit().then(() => openProject(b.dataset.more)); } else openShirt(+b.dataset.shirt); });

/* ---------- Umkleide ---------- */
let camoPic = null, slot = 'top';
const swatch = (k, q) => (k === 'top' && q.id !== 'classic' ? `50% 40%/190% url(${BASE}models/shirt_${q.id}.webp)` : q.sw || `50% 50%/170% url(${(camoPic ??= camo().image.toDataURL('image/webp', 0.8))})`);
const closet = () => `<div class="tabs">${Object.keys(CLOSET).map((k) => `<button type="button" data-slot="${k}" aria-pressed="${k === slot}">${UI[lang].slots[k]}</button>`).join('')}</div>
  <div class="closet">${CLOSET[slot].map((q) => `<button type="button" data-wear="${q.id}" aria-pressed="${q.id === wearing()[slot]}"><i style="background:${swatch(slot, q)}"></i>${q[lang]}</button>`).join('')}</div>`;
async function openOutfits() {
  const t = UI[lang];
  show(`<div class="shirt outfits"><div class="view"><button class="btn" type="button" data-mix>${t.mix}</button><small>${t.drag}</small></div><div class="dtx"><h3>${t.outfit}</h3><div class="wardrobe">${closet()}</div></div></div>`);
  const box = $('.outfits .view', dlg);
  try { const { showDressing } = await import('./three/dressing.js'); if (box.isConnected) shirtStage = showDressing(box); } catch (e) { console.warn('3D-Ansicht nicht verfügbar', e); box.remove(); }
}
dlg.addEventListener('click', (e) => {
  const b = e.target.closest('[data-wear],[data-slot],[data-mix]'); if (!b) return;
  const again = b.dataset.slot ? `[data-slot=${b.dataset.slot}]` : b.dataset.wear ? `[data-wear="${b.dataset.wear}"]` : null;
  if (b.dataset.slot) slot = b.dataset.slot;
  else { wear(b.dataset.wear ? { [slot]: b.dataset.wear } : Object.fromEntries(Object.entries(CLOSET).map(([k, l]) => [k, l[Math.floor(Math.random() * l.length)].id]))); shirtStage?.spin?.(9); sound.play('paper'); }
  $('.wardrobe', dlg).innerHTML = closet(); if (again) $('.wardrobe ' + again, dlg)?.focus({ preventScroll: true });
});

$$('[data-legal]').forEach((b) => (b.onclick = () => show(`<div class="dtx"><h3>${UI[lang][b.dataset.legal]}</h3>${b.dataset.legal === 'imprint'
  ? `<p>Jonas Geiger<br>Unterer Weiler 5, Wustenriet<br>73527 Schwäbisch Gmünd</p><p>${CONTACT.mail}</p>`
  : `<p>${lang === 'de' ? 'Diese Seite setzt keine Cookies und nutzt keine Analyse-Dienste. Schriften, Bilder und 3D-Modelle liegen auf demselben Server. Nur deine Einstellungen für Sprache, Ton und Outfit und die verschlüsselten Nachrichten aus dem Projekt Verschlusssache werden lokal in deinem Browser gespeichert, die Nachrichten höchstens 24 Stunden.' : 'This site sets no cookies and uses no analytics. Fonts, images and 3D models are served from the same server. Only your settings for language, sound and outfit and the encrypted messages from the project Verschlusssache are stored locally in your browser, the messages for 24 hours at most.'}</p>`}</div>`)));
$('#toggle').onclick = () => {
  const m = $('#more'), open = m.hidden; m.hidden = !open; $('#toggle').textContent = open ? UI[lang].less : UI[lang].more; $('#toggle').setAttribute('aria-expanded', open);
  if (open && !calm) gsap.from(m.children, { y: 50, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'all' });
  ScrollTrigger.refresh();
};
if (matchMedia('(hover:hover)').matches && !calm) document.addEventListener('pointermove', (e) => {
  const p = e.target.closest?.('.tile .pic'); if (!p) return; const r = p.getBoundingClientRect();
  p.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg'); p.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 7 + 'deg');
  p.onpointerleave = () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); };
});

/* ---------- Navigation ---------- */
let active = null;
function movePill() {
  $$('nav a').forEach((a) => a.classList.toggle('on', a.hash === active)); const a = $('nav a.on'), p = $('.pill');
  if (a) { p.style.width = a.offsetWidth + 'px'; p.style.transform = `translateX(${a.offsetLeft}px)`; } p.style.opacity = a ? 1 : 0;
}
const lenis = calm ? null : new Lenis({ autoRaf: false, lerp: 0.11 });
const target = (h) => (h === '#start' ? 0 : h === '#about' ? $('#about').offsetTop + innerHeight * 2.72 : $(h).getBoundingClientRect().top + scrollY - (h === '#contact' ? -90 : 0));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault();
  leaving = !!inside; const y = target(a.hash); lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y);
});

/* ---------- Bühnen ---------- */
const stages = {};
const load = (k, p) => Promise.resolve().then(p).then((s) => (stages[k] = s)).catch((e) => {
  console.warn('3D nicht verfügbar:', k, e); const el = $(`#${k}-stage`); el.style.setProperty('--f', `url(${new URL(`${BASE}models/still-${k}.webp`, document.baseURI).href})`); el.classList.add('fail');
});
const px = (e) => { const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1; for (const k in stages) if (stages[k]) stages[k].pointer = { x, y }; };
if (!calm) addEventListener('pointermove', px, { passive: true });
/* Gegenstände reagieren auf Klicks, jeder mit seinem eigenen Ton */
const VOICE = { tattoo: 'buzz', camera: 'shutter', arcade: 'arcade', pi: 'blip', keyboard: 'key', laptop: 'blip', monitor: 'blip', chair: 'creak', notes: 'paper', rug: 'step', desk: 'step', can: 'fizz' };
const VOICE2 = { rail: 'grab', rack: 'grab', box0: 'thud', box1: 'thud', box2: 'paper', box3: 'thud', tape: 'pop', plant: 'paper', rug: 'step' };
const VOICE3 = { couch: 'land2', table: 'paper', board: 'step', plant: 'paper', rug: 'step' };
const at = (k, e) => { const r = $(`#${k}-stage`).getBoundingClientRect(); return stages[k]?.at(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); };
// Beide Kameras lösen erst aus, dann geht die Fotoseite auf
const snap = ({ clientX: x, clientY: y }) => setTimeout(() => dlg.open || covered() || openPhotos(x, y), calm ? 0 : 420);
// Auf dem Handy sind die Pfeile und kleinen Dinge nur wenige Pixel groß, dort zählt auch ein Tipp knapp daneben
const coarse = matchMedia('(pointer:coarse)').matches, NEAR = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * Math.PI / 4) * 16, Math.sin(i * Math.PI / 4) * 16]);
$('#hero-stage').onclick = (e) => {
  // Schaut die Figur in die Kamera, wirft jeder Klick. Nur die Pfeile in die Nachbarräume behalten ihre Aufgabe.
  let h = at('hero', e); if (h !== 'arrow' && h !== 'go' && h !== 'figure' && stages.hero.k === 0 && stages.actor?.facing()) return toss();
  if (coarse && NEAR.some(([x, y]) => at('hero', { clientX: e.clientX + x, clientY: e.clientY + y }) === 'go')) h = 'go';
  else if (coarse && (!h || h === 'desk') && NEAR.some(([x, y]) => at('hero', { clientX: e.clientX + x, clientY: e.clientY + y }) === 'camera')) h = 'camera';
  if (!h) return; if (h === 'figure') return toss(false, true); // Klick auf die Figur: No-Look-Wurf
  if (h === 'arrow') return walk('studio'); if (h === 'go') return walk('lounge'); if (h === 'home') return walk(null);
  if (h === 'visitor') { stages.hero.visitor.greet(); return sound.play('hey'); }
  if (h.startsWith('l:')) return lounge(h.slice(2), e);
  if (h === 'hoop' || h === 'bin') return toss();
  if (h === 's:mirror') { stages.hero.studio.hit('mirror'); sound.play('blip'); setTimeout(() => dlg.open || openOutfits(), calm ? 0 : 260); return; }
  if (h.startsWith('s:')) { const n = h.slice(2), S = stages.hero.studio; if (n === 'tripod' || n === 'softbox') { sound.play('shutter'); calm ? S.hit(n) : S.flash(); if (n === 'tripod') snap(e); } else { S.hit(n); sound.play(VOICE2[n] || 'hover'); } return; }
  if (h.startsWith('shirt')) { const i = +h.slice(5); stages.hero.studio.push(i, 1.6); sound.play('paper'); setTimeout(() => dlg.open || openShirt(i), calm ? 0 : 420); return; }
  if (h.startsWith('letter')) { stages.hero.name.hit(+h.slice(6)); sound.play('pop'); return; }
  stages.hero.hit(GROUPS.indexOf(h)); sound.play(VOICE[h] || 'pop');
  if (h === 'camera') snap(e);
  // Im Automaten steckt der Raspberry Pi mit Pi-hole: kurz wackeln lassen, dann heranfahren und das Projekt auf seinem Bildschirm zeigen
  if (h === 'arcade' || h === 'pi') setTimeout(() => dlg.open || covered() || cabinet?.open(), calm ? 0 : 300);
};
/** Sprungwurf, ein frischer Wurf beginnt mit Stepback, egal was die Figur gerade tut. Nur ohne Animationen wackelt bloß das Netz. */
function toss(held, own) {
  const n = stages.hero.name, a = stages.actor, cue = (k, v) => sound.play(k, v);
  n.onNet = () => cue('net'); n.onBin = () => { cue('thud', 0.6); };
  if (a) a.onCue = cue; if (calm || !a?.shoot(n.hoop, (from) => n.toss(from), held, own)) { n.hit(1); cue('net'); }
}
/** Dinge im Wohnzimmer. */
function lounge(n, e) {
  const L = stages.hero.lounge;
  if (n === 'ball') { const v = stages.hero.visitor; L.kick(v?.here ? v.fig.root.position : null); return sound.play('kick'); }
  if (n === 'dart') { L.click(); return sound.play('whoosh', 0.3); }
  if (n === 'lamp') { sound.play('switch'); const on = L.light(); return root.classList.toggle('evening', on); }
  if (n === 'spkL' || n === 'spkR') return L.bass(); if (n === 'dj') { L.scratch(); return sound.play('scratch'); }
  if (n === 'tv') { L.zap(); return sound.play('zap'); } if (n === 'console') { L.game(); return sound.play('arcade'); }
  L.hit(n); if (/^(pic|pola)/.test(n)) { sound.play('shutter'); return snap(e); } sound.play(VOICE3[n] || 'hover');
}
/** Schwenk in einen Nachbarraum ('studio' links, 'lounge' rechts) oder mit null zurück ins Zimmer. */
let inside = null, leaving = false; // leaving: ein Link der Navigation führt gerade aus dem Nachbarraum heraus
const doors = () => { root.classList.toggle('studio', inside === 'studio'); root.classList.toggle('lounge', inside === 'lounge'); root.classList.toggle('evening', inside === 'lounge' && !!stages.hero.lounge?.evening); $('.to-studio').hidden = !!inside || !stages.hero.studio; $('.to-lounge').hidden = !!inside || !stages.hero.lounge; $('.to-room').hidden = !inside; $('.to-outfit').hidden = inside !== 'studio'; };
function walk(to) {
  const h = stages.hero; if (!h || inside === to || (to && (!h[to] || h.k > 0)) || pos > 0.3) return; const from = inside; inside = to; leaving = false; if (to) { h.side = to; if (scrollY) lenis ? lenis.scrollTo(0, { duration: 0.6 }) : scrollTo(0, 0); }
  if (h.studio) h.studio.over = -1; for (const r of [h.studio, h.lounge]) if (r) r.go.over = r.home.over = false;
  const focus = document.activeElement?.matches?.('.walk'); doors(); if (focus) $(to ? '.to-room' : '.to-' + from).focus();
  gsap.killTweensOf(h, 'k'); sound.play('whoosh'); if (calm) { h.k = to ? 1 : 0; h[h.side].skip(); } else gsap.to(h, { k: to ? 1 : 0, duration: 1.7, ease: 'power3.inOut' });
}
/* In den Nachbarräumen führt jedes Scrollen zurück an den Schreibtisch. Nach unten zum Hologramm geht es erst von dort. */
let spun = 0, left = 0, grip = null;
const beside = () => !leaving && !dlg.open && !covered() && (!!inside || (left > 0 && stages.hero.k > 0.01));
const goHome = () => { if (!inside) return; left = performance.now(); walk(null); };
const hush = (e) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
addEventListener('wheel', (e) => {
  if (e.ctrlKey) return; const now = performance.now(), gap = now - spun; spun = now;
  // Nachlauf vom Trackpad abfangen, bis kurz Ruhe war. Sonst rutscht die Seite gleich weiter nach unten.
  if (beside() || (left && now - left < 2600 && gap < 140)) { hush(e); if (Math.abs(e.deltaY) > 3) goHome(); } else left = 0;
}, { passive: false, capture: true });
addEventListener('touchstart', (e) => { grip = e.touches.length === 1 && beside() ? e.touches[0].clientY : null; }, { passive: true, capture: true });
addEventListener('touchmove', (e) => { if (grip === null || e.touches.length > 1) return; hush(e); if (Math.abs(e.touches[0].clientY - grip) > 24) goHome(); }, { passive: false, capture: true });
addEventListener('keydown', (e) => {
  if (!beside() || !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) || (e.key === ' ' && e.target.closest?.('button,a'))) return; e.preventDefault(); goHome();
});
$('.to-studio').onclick = () => walk('studio'); $('.to-lounge').onclick = () => walk('lounge'); $('.to-room').onclick = () => walk(null); $('.to-outfit').onclick = openOutfits;
// W wirft. Gedrückt halten geht auch, dann folgt Ball auf Ball, aber kein weiterer Stepback
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'w' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (!stages.hero?.name || stages.hero.k > 0 || pos > 0.01 || dlg.open || covered() || (e.repeat && stages.actor?.waiting() > 3)) return; toss(e.repeat);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.open && !covered()) walk(null); });
$('#contact-stage').onclick = (e) => { const h = at('contact', e); if (h === null || h === undefined) return; if (h === 'figure') { stages.contact.dance(12 * BEAT); sound.play('hey'); } else { stages.contact.hit(h); sound.play(h < 5 ? 'thud' : 'paper'); } };
if (matchMedia('(hover:hover)').matches) for (const k of ['hero', 'contact']) { let n = 0, over = null; $(`#${k}-stage`).addEventListener('pointermove', (e) => { if (n++ % 4 || !stages[k]) return; const h = at(k, e) ?? null; $(`#${k}-stage`).style.cursor = h === null && !(k === 'hero' && stages.hero.k === 0 && stages.actor?.facing()) ? '' : 'pointer'; if (k === 'hero' && stages.hero.studio) { const S = stages.hero.studio, i = String(h).startsWith('shirt') ? +h.slice(5) : -1; if (i >= 0 && i !== S.over) { S.push(i, 0.4); sound.play('paper', 0.6, 0.12); } S.over = i; S.go.over = h === 'arrow'; S.home.over = h === 'home'; const L = stages.hero.lounge; if (L) { L.go.over = h === 'go'; L.home.over = h === 'home'; } } if (h !== over && String(h).startsWith('letter')) { stages.hero.name.hit(+h.slice(6)); sound.play('hover'); } over = h; }, { passive: true }); }
$('#links').addEventListener('pointerover', () => stages.contact?.wave(1.6));

let last = 0;
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((t) => {
  const dt = Math.min(0.05, t - last); last = t; lenis?.raf(t * 1000);
  if (document.hidden || project.isOpen() || stages.hero?.still()) return; // Die Projektseite verdeckt alles, die Bühnen pausieren
  if (stages.actor && stages.hero) { const x = stages.hero.grown('chair'); stages.actor.pop = Math.max(0, x); }
  for (const k in stages) { if (k === 'holo' ? pos < 0.01 : k === 'actor' && pos >= 1) continue; stages[k]?.render(t, dt); }
  shirtStage?.render(t, dt);
  speed *= Math.exp(-dt * 6);
  if (sound.on && sound.core) {
    const near = Math.min(1, Math.max(0, (pos - 0.7) / 0.4)) * Math.min(1, Math.max(0, (3.7 - pos) / 0.7)); sound.core.holo(near, scan, Math.min(1, speed / 40));
    if (pos < 0.4 && stages.actor?.type > 0.6 && Math.random() < dt * 5.5) sound.play('key', 0.5);
  }
});
lenis?.on('scroll', ScrollTrigger.update);
let pos = 0, scan = 0, speed = 0, lastY = scrollY;

/* ---------- Eigenleben ---------- */
// Die Figur steht immer wieder von allein auf: erst ein No-Look-Wurf, dann reihum in zufälliger Folge
let still = 0, pause = 5, bag = ['solo'], lastAct = '';
const nextAct = () => { if (!bag.length) { bag = ['solo', 'bar', 'arcade', 'solo', 'push'].sort(() => Math.random() - 0.5); if (bag[0] === lastAct) bag.push(bag.shift()); } const i = Math.max(0, bag.findIndex((n) => n !== lastAct)); return bag.splice(i, 1)[0]; };
if (!calm) setInterval(() => {
  const a = stages.actor; if (!a || document.hidden || pos > 0.01 || stages.hero.k > 0 || dlg.open || covered() || a.resting() || a.pop < 0.99) { still = 0; return; }
  still += 0.5; if (still < pause) return;
  const n = nextAct(); a.onCue = (c, v) => sound.play(c, v); a.onSolo = () => stages.hero.k === 0 && toss(false, true); if (a.start(n)) { lastAct = n; still = 0; pause = 6 + Math.random() * 5; } else bag.unshift(n);
}, 500);

/* ---------- Scroll-Regie ---------- */
/** Lebenslauf auf- und zuklappen. Offen steht er groß neben der Figur, die drei anderen Karten klappen so lange ein. */
function unfold(open) {
  const c = $('.c4'), rest = ['.c1', '.c2', '.c3'].map((q) => $(q)); if (open === c.classList.contains('open')) return;
  c.classList.toggle('open', open); $('button', c).setAttribute('aria-expanded', open); $('#cv').parentElement.inert = !open; $('.pin').classList.toggle('cv', open); if (stages.holo) stages.holo.aside = open;
  if (open) CV.forEach((_, i) => setTimeout(() => c.classList.contains('open') && sound.play('key', 0.8, 0.02), 250 + i * 110)); else rest.forEach((r) => r.classList.contains('on') && decode(r));
}
$('.c4 button').onclick = () => { const o = !$('.c4').classList.contains('open'); sound.play(o ? 'whoosh' : 'step', 1, o ? 0.4 : 1); unfold(o); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('.c4').classList.contains('open')) { sound.play('step'); unfold(false); $('.c4 button').focus(); } });
$('#cv').parentElement.inert = true;
function direct() {
  // Name und Ort gleich zu Beginn, der Text bei 60 %, die Skills bei 90 %, bei 100 % der Lebenslauf. Danach geht es weiter zu den Projekten.
  const cards = [['.c1', 0.08], ['.c2', 0.6], ['.c3', 0.9], ['.c4', 1]].map(([s, v]) => [$(s), v]), cnt = $('.count'), hero = $('.hero'), over = $('#actor-stage'), about = $('.holo');
  // Töne und Reaktionen, die an einer Stelle des Scrollwegs hängen
  const cues = [[0.1, () => sound.play('creak', 1, 0.5)], [0.36, () => sound.play('whoosh', 1, 0.4)], [0.56, () => sound.play('step')], [0.7, () => sound.play('step')], [0.84, () => { sound.play('land', 1, 0.6); stages.holo?.ping(); }]];
  const place = () => {
    const y = Math.max(0, scrollY), s = y / innerHeight, was = pos, before = scan; speed += Math.abs(y - lastY) * 0.12; lastY = y; pos = s; scan = scanAt(s);
    if (stages.holo) { stages.holo.s = s; stages.holo.scan = scan; } if (stages.actor) stages.actor.s = s; const h0 = stages.hero;
    if (inside && !leaving && s > was) { pos = scan = lastY = 0; scrollTo(0, 0); return goHome(); } // Bildlaufleiste gezogen
    if (h0) { h0.s = s; if (inside && s > 0.3) { inside = null; leaving = false; gsap.killTweensOf(h0, 'k'); h0.k = 0; doors(); } }
    over.style.visibility = s < 1 ? 'visible' : 'hidden';
    if (s < 1.1) { const { r, k } = cardAt(s, calm); hero.style.transform = s > 0 && !calm ? `rotate(${r}rad) scale(${k})` : ''; hero.style.borderRadius = calm ? '' : `0 0 ${Math.min(1, s * 3) * 56}px ${Math.min(1, s * 3) * 56}px`; }
    if (s > was && s < 1.4) for (const [c, f] of cues) if (was < c && s >= c) f();
    cnt.textContent = String(Math.round(scan * 100)).padStart(3, '0'); about.style.setProperty('--scan', scan);
    for (const [c, v] of cards) { const on = scan >= v; if (on !== c.classList.contains('on')) { c.classList.toggle('on', on); if (on) { sound.play('blip'); decode(c); } if (v === 1 && !on) unfold(false); } }
    if (scan >= 1 && before < 1) { stages.holo?.flash(); stages.holo?.ping(); sound.play('done', 1, 0.6); }
    const step = Math.floor(scan * 20); if (scan > 0 && scan < 1 && step !== Math.floor(before * 20)) sound.play('key', 0.7, 0.05);
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: place, onRefresh: place }); direct.place = place; place();
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: spy }); spy();
  if (!calm) {
    ScrollTrigger.batch('#grid .tile', { start: 'top 92%', once: true, onEnter: (b) => { b.forEach((_, i) => setTimeout(() => sound.play('pop', 0.6), i * 110)); gsap.fromTo(b, { y: 120, opacity: 0, scale: 0.86, rotation: (i) => (i % 2 ? 4 : -4) }, { y: 0, opacity: 1, scale: 1, rotation: 0, duration: 1, stagger: 0.11, ease: 'back.out(1.5)', clearProps: 'all' }); } });
    const head = { trigger: '#projects h2', start: 'top 82%', once: true };
    gsap.from('#projects h2 em', { scale: 2.2, rotation: 14, opacity: 0, duration: 0.5, delay: 0.35, ease: 'back.out(1.6)', scrollTrigger: head, onStart: () => sound.play('thud', 0.6) });
    gsap.from('#projects h2 span', { yPercent: 60, opacity: 0, rotation: 3, duration: 0.8, ease: 'back.out(1.7)', scrollTrigger: head });
    gsap.from('.say > *', { y: 60, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '#contact', start: 'top 55%' } });
  }
  ScrollTrigger.create({ trigger: '#contact', start: 'top 62%', onEnter: () => { arrived = true; arrive(); } });
  ScrollTrigger.create({ trigger: '#contact', start: 'top 30%', onEnter: () => sound.play('whoosh', 0.5, 1) });
}
/** Kisten fallen, danach hüpft und winkt die Figur. Wartet, bis die Szene geladen ist. */
let arrived = false;
function arrive() {
  const c = stages.contact; if (!arrived || !c || c.greeted) return; c.greeted = true; c.play = true;
  c.onLand = (g) => sound.play(g < 5 ? 'thud' : 'paper', 1, 0.02); c.onBeat = (n) => sound.play('stomp', n % 4 ? 0.75 : 1, 0.1);
  if (calm) { c.wave(2.8); return; }
  // Hakken, bis alle Kisten liegen und noch ein paar Schläge länger, dann winken
  const sec = Math.ceil((c.fall + 1.4) / BEAT / 4) * 4 * BEAT; c.dance(sec); setTimeout(() => { c.wave(2.8); sound.play('hey'); }, sec * 1000 + 250);
}
/** Text einer Infokarte entschlüsselt sich Zeichen für Zeichen. */
function decode(card) {
  if (calm) return; const box = card.querySelector('b,p'), key = box.dataset.t, full = key ? UI[lang][key] : box.textContent; box._full ??= full; const text = key ? full : box._full, n = text.length, t0 = performance.now(), dur = 260 + n * 9;
  box.style.minHeight = box.offsetHeight + 'px'; clearInterval(box._i);
  box._i = setInterval(() => { const p = (performance.now() - t0) / dur; if (p >= 1) { clearInterval(box._i); box.textContent = key ? UI[lang][key] : text; box.style.minHeight = ''; return; } const k = Math.floor(p * n); box.textContent = text.slice(0, k) + [...text.slice(k)].map((c, i) => (c === ' ' ? ' ' : i < 5 ? '#/<>*+=01'[Math.floor(Math.random() * 9)] : '\u00a0')).join(''); }, 33);
}
function spy() {
  const mid = innerHeight * 0.5, top = (s) => $(s).getBoundingClientRect().top, y = scrollY;
  const a = top('#contact') < mid ? '#contact' : top('#projects') < mid ? '#projects' : y > innerHeight * 0.6 ? '#about' : null;
  if (a !== active) { active = a; movePill(); }
  root.classList.toggle('scrolled', y > innerHeight * 0.5);
  root.classList.toggle('at-contact', top('#contact') < 40);
  root.classList.toggle('dark', y > innerHeight * 0.93 && top('#projects') > 50);
}

/* ---------- Start ---------- */
setText();
$$('h1 span').forEach((s) => { const w = s.textContent; s.setAttribute('aria-label', w); s.innerHTML = [...w].map((c) => `<i aria-hidden="true">${c}</i>`).join(''); });
const bar = $('.bar i');
await document.fonts.load('800 60px "Gabarito Variable"').catch(() => {});
document.fonts.load('600 20px "Martian Mono Variable"');
await load('hero', () => createHero($('#hero-stage'), (p) => (bar.style.transform = `scaleX(${p})`)));
/* ---------- Name in 3D ---------- */
if (stages.hero) try { await stages.hero.setName('wall'); root.classList.add('name3d'); } catch (e) { console.warn('3D-Name nicht verfügbar', e); }
await load('holo', () => createHolo($('#holo-stage')));
if (stages.hero && stages.holo) await load('actor', () => createActor($('#actor-stage'), stages.hero, stages.holo, calm));
$('#loader').classList.add('done');
if (stages.hero) { const h = stages.hero; h.onPop = () => sound.play('pop', 0.7); if (calm || scrollY > innerHeight * 0.3) h.skip(); else h.play = true; }
if (!calm && !root.classList.contains('name3d')) gsap.from('h1 i', { yPercent: 70, opacity: 0, rotation: 8, duration: 0.9, stagger: 0.045, ease: 'back.out(1.8)', delay: 0.15 });
direct(); movePill();
project.start(lang, { open: () => { lenis?.stop(); root.classList.add('reading'); }, close: () => { root.classList.remove('reading'); lenis?.start(); } });
cabinet = createCabinet('pi-hole-ad-block', {
  hero: () => stages.hero, lang: () => lang, setLang: (l) => l !== lang && $('.lang').click(), fallback: () => openProject('pi-hole-ad-block'),
  open() { const h = stages.hero; if (h.grown('can') < 1) h.skip(); lenis?.stop(); scrollTo(0, 0); gsap.killTweensOf(h, 'k'); h.k = 0; inside = null; doors(); root.classList.add('cabinet'); },
  close() { root.classList.remove('cabinet'); lenis?.start(); },
});
setTimeout(async () => {
  try { const S = await stages.hero?.openStudio(); if (S) { S.onPop = () => sound.play('pop', 0.6); doors(); } } catch (e) { console.warn('Fotostudio nicht verfügbar', e); }
  try { const L = await stages.hero?.openLounge(calm); if (L) { L.onBeat = (i) => sound.play(i % 4 === 3 ? 'sub2' : 'sub', 1, 0.02); L.onPop = () => sound.play('pop', 0.6); L.onDart = () => sound.play('dart'); L.onClub = (on) => { sound.play('switch'); if (on) sound.play('whoosh', 0.6); }; L.ball.onBounce = (v) => sound.play('bounce', v, 0.06); doors(); } } catch (e) { console.warn('Wohnzimmer nicht verfügbar', e); }
  // Ohne Animationen bleiben die Nachbarräume leer
  if (!calm) try { const v = await stages.hero?.openVisitor(); if (v) v.onCue = (k, x) => sound.play(k, x); } catch (e) { console.warn('Figur im Nachbarraum nicht verfügbar', e); }
  await load('contact', () => createContact($('#contact-stage'), calm)); arrive();
}, 900);
if (import.meta.env.DEV) Object.assign(window, { __stages: stages, __sound: sound });

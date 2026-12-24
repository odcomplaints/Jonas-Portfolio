import '@fontsource-variable/gabarito';
import '@fontsource-variable/martian-mono';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CONTACT, UI, SKILLS, PROJECTS, MORE } from './content.js';
import { createHero } from './three/hero.js';
import { createHolo } from './three/holo.js';
import { createContact } from './three/contact.js';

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
const FULL = new Set(['grill-me-skill', 'adipositas-agent', 'dieter-rams']);
const PAD = { 'od-complaints': '6%', 'component-library': '7%', 'cipher-craft': '9%', 'pi-hole-ad-block': '8%' };
const bg = (p) => `background:${p.bg};--p:${PAD[p.id] || 0}`;
const tile = (p) => `<button class="tile${FULL.has(p.id) ? ' full' : ''}" type="button" data-id="${p.id}"><span class="pic" style="${bg(p)}"><img src="${BASE}projects/${p.id}.webp" alt="" loading="lazy"></span><b>${p.title}</b><small>${p[lang][0]}</small></button>`;

function setText() {
  const t = UI[lang]; root.lang = lang;
  $$('[data-t]').forEach((e) => (e.textContent = t[e.dataset.t]));
  $$('[data-mail]').forEach((e) => (e.href = 'mailto:' + CONTACT.mail));
  $('.lang').textContent = t.lang; $('.lang').setAttribute('aria-label', t.langLabel);
  $('.mouse').setAttribute('aria-label', t.scroll); $('.up').setAttribute('aria-label', t.top);
  $('#skills').innerHTML = SKILLS.map((s) => `<li>${s}</li>`).join('');
  $('#grid').innerHTML = PROJECTS.map(tile).join(''); $('#more').innerHTML = MORE.map(tile).join('');
  $('#toggle').textContent = $('#more').hidden ? t.more : t.less;
  $('#contact h2').innerHTML = t.contactTitle.join('<br>');
  $('#links').innerHTML = Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) => `<a href="${k === 'mail' ? 'mailto:' + v : v}" ${k === 'mail' ? '' : 'target="_blank" rel="noopener"'} aria-label="${k === 'mail' ? v : k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></a>`).join('');
  movePill();
}
$('.lang').onclick = () => { lang = lang === 'de' ? 'en' : 'de'; try { localStorage.setItem('lang', lang); } catch {} setText(); ScrollTrigger.refresh(); };

/* ---------- Projektfenster ---------- */
const dlg = $('#detail'), X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14"/></svg>';
const show = (html) => { $('article', dlg).innerHTML = `<button class="x" type="button" aria-label="${UI[lang].close}">${X}</button>` + html; dlg.showModal(); dlg.scrollTop = 0; lenis?.stop(); };
dlg.addEventListener('close', () => lenis?.start());
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('.tile'); if (!b) return;
  const p = [...PROJECTS, ...MORE].find((q) => q.id === b.dataset.id), en = lang === 'en';
  show(`<div class="dpic${FULL.has(p.id) ? ' full' : ''}" style="${bg(p)}"><img src="${BASE}projects/${p.id}.webp" alt=""></div><div class="dtx"><h3>${p.title}</h3><p>${p[lang][1]}</p>${p.facts.length ? `<dl class="facts">${p.facts.map((f) => `<div><dt>${(en && f[3]) || f[0]}</dt><dd>${en ? f[2] : f[1]}</dd></div>`).join('')}</dl>` : ''}<ul class="tags">${p.tags.map((t) => `<li>${t}</li>`).join('')}</ul>${p.link ? `<a class="btn" href="${p.link}" target="_blank" rel="noopener">${UI[lang].open}</a>` : ''}</div>`);
});
$$('[data-legal]').forEach((b) => (b.onclick = () => show(`<div class="dtx"><h3>${UI[lang][b.dataset.legal]}</h3>${b.dataset.legal === 'imprint'
  ? `<p>Jonas Geiger<br>Unterer Weiler 5, Wustenriet<br>73527 Schwäbisch Gmünd</p><p>${CONTACT.mail}</p>`
  : `<p>${lang === 'de' ? 'Diese Seite setzt keine Cookies und nutzt keine Analyse-Dienste. Schriften, Bilder und 3D-Modelle liegen auf demselben Server. Nur deine Sprachwahl wird lokal in deinem Browser gespeichert.' : 'This site sets no cookies and uses no analytics. Fonts, images and 3D models are served from the same server. Only your language choice is stored locally in your browser.'}</p>`}</div>`)));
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
const target = (h) => (h === '#start' ? 0 : h === '#about' ? $('#about').offsetTop + innerHeight * 2.75 : $(h).getBoundingClientRect().top + scrollY - (h === '#contact' ? -90 : 0));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault();
  const y = target(a.hash); lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y);
});

/* ---------- Bühnen ---------- */
const stages = {};
const load = (k, p) => Promise.resolve().then(p).then((s) => (stages[k] = s)).catch((e) => {
  console.warn('3D nicht verfügbar:', k, e); const el = $(`#${k}-stage`); el.style.setProperty('--f', `url(${new URL(`${BASE}models/still-${k}.webp`, document.baseURI).href})`); el.classList.add('fail');
});
const px = (e) => { const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1; for (const k in stages) if (stages[k]) stages[k].pointer = { x, y }; };
if (!calm) addEventListener('pointermove', px, { passive: true });
$('#hero-stage').onclick = () => stages.hero?.wave();
$('#contact-stage').onclick = () => stages.contact?.wave();
$('#links').addEventListener('pointerover', () => stages.contact?.wave(1.6));

let last = 0;
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((t) => {
  const dt = Math.min(0.05, t - last); last = t; lenis?.raf(t * 1000);
  if (document.hidden) return; for (const k in stages) stages[k]?.render(t, dt);
});
lenis?.on('scroll', ScrollTrigger.update);

/* ---------- Scroll-Regie ---------- */
function direct() {
  if (!calm) gsap.to('.hero', { rotation: -5, scale: 0.94, borderRadius: '0 0 60px 60px', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  const cards = [['.c2', 0.34], ['.c3', 0.56], ['.c1', 0.8]].map(([s, v]) => [$(s), v]), cnt = $('.count');
  ScrollTrigger.create({ trigger: '.holo', start: 'top top-=60%', end: 'bottom bottom', scrub: true, onUpdate(self) {
    const s = Math.min(1, Math.max(0, (self.progress - 0.06) / 0.66)); if (stages.holo) { stages.holo.scan = s; stages.holo.turn = self.progress; }
    cnt.textContent = String(Math.round(s * 100)).padStart(3, '0'); for (const [c, v] of cards) c.classList.toggle('on', s >= v);
  } });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: spy }); spy();
  if (!calm) {
    ScrollTrigger.batch('#grid .tile', { start: 'top 92%', once: true, onEnter: (b) => gsap.fromTo(b, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'all' }) });
    gsap.from('.say > *', { y: 60, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '#contact', start: 'top 55%' } });
  }
  ScrollTrigger.create({ trigger: '#contact', start: 'top 35%', onEnter: () => stages.contact?.wave(2.8) });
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
$('#loader').classList.add('done');
if (!calm) gsap.from('h1 i', { yPercent: 70, opacity: 0, rotation: 8, duration: 0.9, stagger: 0.045, ease: 'back.out(1.8)', delay: 0.15 });
direct(); movePill();
setTimeout(async () => { await load('holo', () => createHolo($('#holo-stage'))); ScrollTrigger.update(); await load('contact', () => createContact($('#contact-stage'))); }, 350);
if (import.meta.env.DEV) window.__stages = stages;

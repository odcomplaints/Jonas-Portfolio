// Besuch am Arcade-Automaten: Die Kamera fährt vor den Bildschirm, darin läuft die Projektseite (arcade.html).
import gsap from 'gsap';
import { sound } from './sound.js';

const HASH = '#automat', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const url = (id, lang) => `${import.meta.env.BASE_URL}arcade.html?lang=${lang}#${id}`;

/** hooks: hero() liefert die Bühne, lang() die Sprache, open/close halten die Startseite an, setLang(l) und fallback() falls der Rahmen nicht lädt. */
export function createCabinet(id, hooks) {
  const box = Object.assign(document.createElement('dialog'), { id: 'cabinet' }), actor = document.querySelector('#actor-stage');
  box.setAttribute('data-lenis-prevent', ''); box.innerHTML = '<div class="tube"><i class="glass"></i></div>'; document.body.append(box);
  const tube = box.firstElementChild; let on = false, frame = null, ready = false, there = false, guard = 0;

  function place() {
    const h = hooks.hero(); if (!on || !h) return; const { x, y, w, h: H, zoom } = h.tube();
    Object.assign(tube.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: H + 'px' }); tube.style.setProperty('--z', zoom);
  }
  const power = () => { if (!on || !ready || !there || tube.classList.contains('on')) return; clearTimeout(guard); place(); tube.classList.add('on'); sound.play('zap'); frame.focus({ preventScroll: true }); };
  const fly = (z, ease, done) => { const h = hooks.hero(); gsap.killTweensOf(h, 'z'); const fade = () => (actor.style.opacity = Math.max(0, 1 - h.z * 4)); if (calm) { h.z = z; fade(); done(); } else gsap.to(h, { z, duration: z ? 1.9 : 1.5, ease, onUpdate: fade, onComplete: done }); };

  function enter() {
    const h = hooks.hero(); if (on || !h) return; on = true; ready = there = false; hooks.open(); h.visit = true; h.onFrame = place;
    frame = Object.assign(document.createElement('iframe'), { src: url(id, hooks.lang()), title: 'Arcade', allow: 'clipboard-write' }); tube.prepend(frame);
    box.showModal(); place(); sound.play('whoosh', 1, 0.2);
    fly(1, 'power2.inOut', () => { there = true; power(); });
    guard = setTimeout(() => { if (on && !ready) { leave(); hooks.fallback(); } }, 9000);
  }
  function exit() {
    if (!on) return; on = false; clearTimeout(guard); tube.classList.remove('on'); const h = hooks.hero();
    setTimeout(() => {
      frame.remove(); box.close(); h.visit = false; sound.play('whoosh', 0.7, 0.2); fly(0, 'power2.inOut', () => {}); hooks.close();
    }, calm || !there ? 0 : 260);
  }
  function leave() { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } exit(); }

  box.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  box.addEventListener('close', () => { if (on) leave(); });
  // Auch neben dem Bildschirm, über dem Gehäuse, lässt sich scrollen
  box.addEventListener('wheel', (e) => { if (e.ctrlKey) return; e.preventDefault(); frame?.contentWindow?.postMessage({ wheel: e.deltaY * (e.deltaMode ? 32 : 1) }, '*'); }, { passive: false });
  addEventListener('message', (e) => {
    const m = e.data?.arcade; if (!m || !on || e.source !== frame?.contentWindow) return;
    if (m.ready) { ready = true; power(); } else if (m.leave) leave(); else if (m.lang) hooks.setLang(m.lang);
    else if (m.play && tube.classList.contains('on')) sound.play(...m.play); else if (m.scroll) hooks.hero().push(m.scroll);
  });
  const sync = () => (location.hash === HASH ? enter() : exit());
  addEventListener('hashchange', sync); sync();
  return { get on() { return on; }, open() { if (location.hash === HASH) enter(); else location.hash = HASH; } };
}

import * as THREE from 'three';
import { Stage, figureLights, loadModel, loadTexture } from './stage.js';
import { Figure, POSES, blendPose } from './figure.js';

const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...o });

/** Bildschirm, der auf einer 2D-Leinwand gezeichnet wird. */
function screen(w, h, draw, fps = 12) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let last = -1;
  return { tex: t, tick(s) { const f = Math.floor(s * fps); if (f === last) return; last = f; draw(g, w, h, f); t.needsUpdate = true; } };
}

const LINES = (() => { let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); const C = ['#ff5a52', '#efe6da', '#9a9290', '#efe6da', '#ffb3a6'];
  return Array.from({ length: 40 }, (_, i) => ({ ind: [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0][i % 11], parts: i % 11 === 10 ? [] : Array.from({ length: 1 + Math.floor(r() * 4) }, () => [2 + Math.floor(r() * 9), C[Math.floor(r() * 5)]]) })); })();

function code(g, w, h, f) {
  g.fillStyle = '#1c1b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a282c'; g.fillRect(0, 0, w, 40); g.fillRect(0, 0, 150, h);
  ['#e5322d', '#efe6da', '#6e6866'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26 + i * 24, 20, 7, 0, 7); g.fill(); });
  for (let i = 0; i < 9; i++) { g.fillStyle = i === 2 ? '#e5322d' : '#5a5557'; g.beginPath(); g.roundRect(22 + (i % 3 ? 14 : 0), 66 + i * 32, 60 + ((i * 37) % 40), 9, 5); g.fill(); }
  const chars = Math.floor(f * 1.6), rows = 14; let row = 0, left = chars % 1400;
  const len = (l) => l.parts.reduce((a, p) => a + p[0] + 1, 2); let k = 0;
  while (left > len(LINES[k % 40])) { left -= len(LINES[k % 40]); k++; }
  for (let i = Math.max(0, k - rows + 1); i <= k; i++, row++) {
    const l = LINES[i % 40]; let x = 190 + l.ind * 30, budget = i === k ? left : 99; const y = 66 + row * 29;
    g.fillStyle = '#57525a'; g.fillRect(166, y, 8, 9);
    for (const [n, c] of l.parts) { const m = Math.min(n, budget); if (m <= 0) break; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, m * 13, 11, 5); g.fill(); x += m * 13 + 12; budget -= n + 1; }
    if (i === k && f % 10 < 6) { g.fillStyle = '#efe6da'; g.fillRect(x, y - 5, 4, 21); }
  }
}
function design(g, w, h, f) {
  g.fillStyle = '#e9e4df'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1c1e'; g.beginPath(); g.roundRect(26, 26, 90, 14, 7); g.fill();
  g.fillStyle = '#e5322d'; g.beginPath(); g.roundRect(w - 96, 22, 70, 22, 11); g.fill();
  const t = f / 12; g.strokeStyle = '#1d1c1e'; g.lineWidth = 13; g.lineCap = 'round'; const n = 90, p = (t * 0.35) % 1.4;
  g.beginPath(); for (let i = 0; i <= n * Math.min(1, p); i++) { const a = (i / n) * Math.PI * 2; const x = w / 2 + Math.sin(a) * 120, y = h / 2 + 24 + Math.sin(a * 2) * 62; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#e5322d'; const a = Math.min(1, p) * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.sin(a) * 120, h / 2 + 24 + Math.sin(a * 2) * 62, 14, 0, 7); g.fill();
}
function arcade(g, w, h, f) {
  g.fillStyle = '#141214'; g.fillRect(0, 0, w, h); const t = f / 12, px = 10, B = ['00100100', '00011000', '01111110', '11011011', '11111111', '01000010'];
  const sx = Math.round(Math.sin(t * 0.9) * 5) * px;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { if ((Math.floor(t * 0.7) * 5 + 3) % 17 === r * 4 + c) continue; g.fillStyle = ['#e5322d', '#efe6da', '#ff8a78'][r]; B.forEach((b, y) => [...b].forEach((q, x) => q === '1' && g.fillRect(56 + c * 104 + sx + x * 8, 50 + r * 72 + y * 8 + (f % 12 < 6 ? 0 : 4), 8, 8))); }
  const x = w / 2 + Math.round(Math.sin(t * 1.4) * 14) * px; g.fillStyle = '#efe6da'; g.fillRect(x - 30, h - 44, 60, 14); g.fillRect(x - 8, h - 58, 16, 14);
  const y = h - 60 - ((t * 260) % 320); g.fillStyle = '#e5322d'; g.fillRect(x - 3, y, 6, 20);
}
function marquee(g, w, h) {
  g.fillStyle = '#efe6da'; g.fillRect(0, 0, w, h); g.fillStyle = '#e5322d'; g.fillRect(0, h - 18, w, 18); g.fillRect(0, 0, w, 8);
  g.fillStyle = '#1d1c1e'; g.font = '800 78px "Gabarito Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PI ARCADE', w / 2, h / 2 - 2);
}

export async function createHero(el, progress) {
  const st = new Stage(el, { fov: 27 });
  const names = ['room_a.webp', 'room_b.webp', 'floor.webp', 'wall.webp', 'poster.webp', 'pola0.webp', 'pola1.webp', 'pola2.webp'];
  let done = 0; const tick = (p) => p.then((x) => (progress(++done / (names.length + 1)), x));
  const [room, ...tex] = await Promise.all([tick(loadModel('room.glb')), ...names.map((n) => tick(loadTexture(n)))]);
  const T = Object.fromEntries(names.map((n, i) => [n.split('.')[0], tex[i]]));
  const screens = { mon_screen: screen(1024, 512, code, 14), lap_screen: screen(512, 330, design), arc_screen: screen(520, 400, arcade, 12), arc_marquee: screen(580, 130, marquee, 0.01) };
  room.traverse((m) => {
    if (!m.isMesh) return; const n = m.name;
    if (screens[n]) m.material = flat(screens[n].tex);
    else if (n === 'floor' || n === 'wall') { m.material = flat(T[n], { transparent: true, depthWrite: false }); m.renderOrder = -1; }
    else m.material = flat(T[n]);
  });
  st.scene.add(room);
  figureLights(st.scene);
  const fig = (st.fig = new Figure()); fig.root.position.set(-0.12, 0, -0.06); fig.root.rotation.y = Math.PI; st.scene.add(fig.root);
  fig.setPose('sit'); fig.offset.type = 1;

  // Beim Klick auf die Figur dreht sie sich kurz um und winkt.
  const greet = { ...POSES.sit, torso: [0.02, -0.8, 0], head: [-0.04, -1.25, 0.04], hr: [-0.6, 1.24, -0.02], hrr: [0, -2.2, 2.9], pr: [-1, -0.5, -0.2], hl: [0.1, 0.84, 0.46] };
  let hi = 0, hiT = 0;
  st.wave = () => (hiT = 2.6);
  const cam = st.camera, base = new THREE.Vector3(3.3, 3.05, 6.1), look = new THREE.Vector3(), sway = { x: 0, y: 0 };
  st.frame = (w, h) => {
    const a = w / h, mobile = w < 821;
    cam.fov = mobile ? 34 : 27; st.dist = mobile ? Math.max(1, 0.98 / a) * 1.02 : Math.max(1, 1.62 / a);
    // Bildausschnitt verschieben statt Kamera drehen: so bleibt links Platz für den Namen
    if (mobile) cam.setViewOffset(w, h, 0, -h * 0.15, w, h); else cam.setViewOffset(w, h, -w * 0.17, -h * 0.035, w, h);
    look.set(mobile ? 0.5 : 0.42, mobile ? 0.95 : 1.12, -0.5);
  };
  st.update = (t, dt) => {
    sway.x += (st.pointer.x - sway.x) * Math.min(1, dt * 4); sway.y += (st.pointer.y - sway.y) * Math.min(1, dt * 4);
    cam.position.copy(base).sub(look).multiplyScalar(st.dist).add(look); cam.position.x += sway.x * 0.28; cam.position.y -= sway.y * 0.16; cam.lookAt(look);
    hiT = Math.max(0, hiT - dt); hi += ((hiT > 0 ? 1 : 0) - hi) * Math.min(1, dt * 7);
    fig.pose = blendPose(POSES.sit, greet, hi); fig.offset.type = 1 - hi; fig.offset.wave = hi;
    fig.look.x = -sway.x * 0.35 * (1 - hi); fig.look.y = sway.y * 0.14 * (1 - hi);
    fig.tick(t, dt);
    for (const k in screens) screens[k].tick(t);
  };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

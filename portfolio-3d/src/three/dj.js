// Die beweglichen Teile des DJ-Pults: Drehteller, kleine Anzeigen und leuchtende Pads.
// Tisch und Gehäuse sind gebacken (Gruppe 'dj' in blender/lounge.py), die Maße hier müssen dazu passen.
import * as THREE from 'three';

export const DESK = { x: 0.2, z: 0.28, top: 0.8, w: 1.72, d: 0.6 };
const TAU = Math.PI * 2, W = 512, H = 256;

function label() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), o = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
  o(127, '#262427'); g.strokeStyle = '#3a373b'; g.lineWidth = 2; for (let r = 62; r < 122; r += 9) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
  o(52, '#e5322d'); o(20, '#efe6da'); o(6, '#1d1c1e'); g.fillStyle = '#efe6da'; g.beginPath(); g.roundRect(120, 6, 16, 46, 8); g.fill(); g.fillRect(124, 82, 8, 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Gibt { group, live, scratch(seite, sekunden), turn, update } zurück. live steuert, wie viel los ist (0..1). */
export function createDesk() {
  const group = new THREE.Group(); group.position.set(DESK.x, 0, DESK.z);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const glow = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), dull = new THREE.MeshBasicMaterial({ map: label(), toneMapped: false }), jogs = [];
  /** Flach liegendes Feld, u0..v1: Ausschnitt der gemeinsamen Leinwand. */
  const field = (w, d, x, y, z, u0, v0, u1, v1) => { const q = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), uv = q.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i)); const m = new THREE.Mesh(q, glow); m.position.set(x, y, z); group.add(m); };
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.104, 56).rotateX(-Math.PI / 2), dull); m.position.set(s * 0.42, DESK.top + 0.0855, -0.055); m.rotation.y = s; group.add(m); jogs.push(m);
    field(0.215, 0.076, s * 0.42, DESK.top + 0.0735, 0.137, s < 0 ? 0 : 0.5, 0.5, s < 0 ? 0.5 : 1, 1);
  }
  field(0.17, 0.17, 0.715, DESK.top + 0.0495, -0.05, 0, 0, 0.5, 0.5); field(0.022, 0.13, 0, DESK.top + 0.0815, -0.09, 0.5, 0, 0.56, 0.5);
  const st = { group, live: 0, on: false, held: [0, 0], lit: 0, jogs }, rub = [0, 0], pads = new Float32Array(16); let frame = -1, on = 0;
  /** Einen Teller s (0 links, 1 rechts) für eine Weile hin und her reiben. */
  st.scratch = (s, sec = 0.5) => { rub[s] = sec; st.lit = Math.max(st.lit, sec + 0.8); };
  st.update = (t, dt, night, size) => {
    group.scale.setScalar(Math.max(0.001, size)); dull.color.setRGB(1 - night * 0.5, 1 - night * 0.6, 1 - night * 0.62);
    st.lit = Math.max(0, st.lit - dt); const want = Math.max(st.live, st.lit > 0 ? 0.8 : 0); on += (want - on) * Math.min(1, dt * 6);
    jogs.forEach((m, s) => { rub[s] = Math.max(0, rub[s] - dt); if (st.held[s]) return; m.rotation.y -= rub[s] > 0 ? Math.cos(t * 24) * 15 * dt : (0.7 + on * 2.6) * dt; });
    const f = Math.floor(t * 12); if (f === frame) return; frame = f;
    g.fillStyle = '#0e0d10'; g.fillRect(0, 0, W, H);
    for (const s of [0, 1]) { // Wellenform, läuft an der roten Marke in der Mitte vorbei
      const x0 = s * 256, off = -jogs[s].rotation.y * 3; for (let i = 0; i < 32; i++) { const k = i - 16 + Math.floor(off), v = 8 + Math.abs(Math.sin(k * 1.7 + s) * Math.sin(k * 0.37)) * 40 + (((k % 8) + 8) % 8 === 0 ? 34 : 0); g.fillStyle = i < 16 ? '#8f8a88' : '#ff8a78'; g.fillRect(x0 + i * 8 + 1, 64 - v / 2, 5, v); } g.fillStyle = '#e5322d'; g.fillRect(x0 + 125, 8, 5, 112);
    }
    for (let i = 0; i < 16; i++) { pads[i] *= 0.72; if (Math.random() < 0.015 + on * 0.16) pads[i] = 1; const v = 0.22 + pads[i] * 0.78, col = [[229, 50, 45], [255, 138, 120], [239, 230, 218], [229, 50, 45]][(i + (i >> 2)) % 4]; g.fillStyle = `rgb(${col.map((q) => Math.round(q * v)).join()})`; g.beginPath(); g.roundRect((i % 4) * 64 + 7, 128 + (i >> 2) * 32 + 3, 50, 26, 5); g.fill(); }
    const lv = 0.12 + on * (0.45 + 0.4 * Math.abs(Math.sin(t * TAU))); for (let i = 0; i < 9; i++) { g.fillStyle = i / 9 < lv ? (i > 6 ? '#ff4a40' : i > 4 ? '#ffb469' : '#efe6da') : '#38353a'; g.fillRect(257, 244 - i * 14, 30, 10); }
    tex.needsUpdate = true;
  };
  return st;
}

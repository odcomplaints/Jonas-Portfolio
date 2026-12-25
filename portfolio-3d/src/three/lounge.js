// Wohnzimmer rechts neben dem Zimmer: Couch, Fernseher, Standboxen, DJ-Pult, Dartscheibe, Lampe und ein Fußball vor dem Teppich.
// Ein roter Pfeil auf dem Boden führt hinüber. Modell und Texturen für Tag und Abend aus blender/lounge.py.
import * as THREE from 'three';
import { arrow } from './studio.js';
import { createClub } from './club.js';
import { createDesk } from './dj.js';
import { loadModel, loadTexture, propMaterial, propUniforms, pick, screen } from './stage.js';

/** Mitte des Wohnzimmers im gemeinsamen Raum. */
export const LX = 12;
/** Farbe, in die Boden und Wand am Abend auslaufen. Muss zu den gebackenen Rändern passen, pack.py gibt sie aus. */
const DUSK = '#453e47';
// Reihenfolge der Gruppen in lounge.py
const PROPS = ['couch', 'table', 'board', 'tv', 'console', 'dj', 'spkL', 'spkR', 'dart', 'lamp', 'pic0', 'pic1', 'plant', 'rug', 'pola0', 'pola1', 'pola2'], END = PROPS.length * 0.075 + 0.75;
const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, back = (x) => { const y = clamp(x) - 1; return 1 + 2.7 * y ** 3 + 1.7 * y * y; };

/* ---------- Fernseher ---------- */
const PX = 8;
const dots = (g, rows, x, y, c, s = PX) => { g.fillStyle = c; rows.forEach((r, j) => [...r].forEach((q, i) => q === '1' && g.fillRect(x + i * s, y + j * s, s, s))); };
const MAN = [['0110', '0110', '1111', '0110', '1001'], ['0110', '0110', '1111', '0110', '0110']];
/** Kleines Pixel-Fußballspiel, zwei gegen zwei, spielt sich selbst. */
function football(goalFor) {
  const b = { x: 40, y: 23, u: 14, v: 6 }, men = [[24, 14, 0], [18, 32, 0], [56, 14, 1], [62, 32, 1]].map(([x, y, t]) => ({ x, y, t, hx: x, hy: y })), score = [0, 0]; let flash = 0;
  return (g, w, h, f) => {
    const dt = 1 / 14; b.x += b.u * dt; b.y += b.v * dt; if (b.y < 7 || b.y > 42) { b.v *= -1; b.y = Math.min(42, Math.max(7, b.y)); }
    if (b.x < 3 || b.x > 77) { const goal = b.y > 17 && b.y < 32; if (goal) { score[b.x < 3 ? 1 : 0]++; if (Math.max(...score) > 9) score.fill(0); flash = 16; if (b.x > 3) goalFor(); b.x = 40; b.y = 24; b.u = (Math.random() < 0.5 ? -1 : 1) * 12; b.v = Math.random() * 16 - 8; } else { b.u *= -1; b.x = Math.min(77, Math.max(3, b.x)); } }
    for (const m of men) {
      const near = Math.abs(b.x - m.x) + Math.abs(b.y - m.y) < 24, tx = near ? b.x + (m.t ? 2 : -2) : m.hx, ty = near ? b.y : m.hy + (b.y - 24) * 0.3, d = Math.hypot(tx - m.x, ty - m.y) || 1, s = Math.min(d, 11 * dt); m.x += ((tx - m.x) / d) * s; m.y += ((ty - m.y) / d) * s;
      if (Math.hypot(b.x - m.x, b.y - m.y) < 3) { const a = (Math.random() - 0.5) * 1.5, k = 24 + Math.random() * 12; b.u = Math.cos(a) * k * (m.t ? -1 : 1); b.v = Math.sin(a) * k; }
    }
    if (flash) flash--; for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#2f7d43' : '#37894b'; g.fillRect((i * w) / 10, 0, w / 10 + 1, h); }
    g.fillStyle = '#ffffffb0'; g.fillRect(w / 2 - 2, 48, 4, h - 96 + 24); g.fillRect(16, 44, w - 32, 4); g.fillRect(16, h - 16, w - 32, 4); for (const x of [16, w - 20]) g.fillRect(x, 44, 4, h - 56);
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 4; g.strokeRect(16, 130, 64, 130); g.strokeRect(w - 80, 130, 64, 130); g.beginPath(); g.arc(w / 2, 195, 46, 0, 7); g.stroke();
    for (const m of men) dots(g, MAN[(f >> 1) % 2], m.x * PX - 16, m.y * PX - 24, m.t ? '#f4f1ee' : '#e5322d');
    g.fillStyle = '#fff'; g.fillRect(b.x * PX - 6, b.y * PX - 6, 12, 12);
    g.fillStyle = '#131215'; g.fillRect(0, 0, w, 36); g.fillStyle = flash % 4 > 1 ? '#e5322d' : '#efe6da'; g.font = '800 26px "Martian Mono Variable",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(flash ? 'GOAL!' : `${score[0]} : ${score[1]}`, w / 2, 19);
  };
}
/** Testbild in den Farben der Seite. */
function test(g, w, h, f) {
  ['#efe6da', '#e5b52d', '#8fb7a3', '#5b9a55', '#d98a7b', '#e5322d', '#40506e', '#1d1c1e'].forEach((c, i) => { g.fillStyle = c; g.fillRect((i * w) / 8, 0, w / 8 + 1, h); });
  g.fillStyle = '#131215'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillRect(w / 2 - 130, h / 2 - 60, 260, 84); g.fillStyle = '#efe6da'; g.font = '800 46px "Gabarito Variable",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('jonas tv', w / 2, h / 2 - 17);
  g.fillStyle = '#e5322d'; g.fillRect(((f * 9) % (w + 80)) - 80, h * 0.84, 80, 12);
}
/** Pegel zum Basstest der Anlage. */
function levels(beat) { return (g, w, h, f) => { g.fillStyle = '#131215'; g.fillRect(0, 0, w, h); const b = beat(); for (let i = 0; i < 20; i++) { const v = 0.12 + Math.abs(Math.sin(i * 1.7 + f * 0.31) * Math.sin(i * 0.6 - f * 0.17)) * 0.35 + b * (1 - i / 26) * 0.75, n = Math.round(Math.min(1, v) * 14); for (let j = 0; j < n; j++) { g.fillStyle = j > 10 ? '#fff6f0' : j > 7 ? '#ff8a78' : '#e5322d'; g.fillRect(14 + i * 31, h - 34 - j * 23, 24, 16); } } }; }

/* ---------- Fußball ---------- */
/** 12 Fünfecke und 20 Sechsecke: die Punkte liegen auf den Ecken und Flächen eines Ikosaeders. */
const BALL = 0.125;
function leather() {
  const P = (1 + Math.sqrt(5)) / 2, v = [], h = [], q = 1 / P; for (const a of [-1, 1]) for (const b of [-P, P]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) h.push([a, b, c]); h.push([0, a * q, b * P], [a * q, b * P, 0], [a * P, 0, b * q]); }
  const V = (l) => l.map((p) => new THREE.Vector3(...p).normalize());
  return new THREE.ShaderMaterial({ uniforms: { five: { value: V(v) }, six: { value: V(h) }, uNight: { value: 0 } },
    vertexShader: 'varying vec3 p,n;void main(){p=position;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 five[12],six[20];uniform float uNight;varying vec3 p,n;
      void main(){vec3 d=normalize(p);float a=0.,b=0.,f=0.;for(int i=0;i<12;i++){float k=dot(d,five[i])/2.327;if(k>a){b=a;a=k;f=1.;}else b=max(b,k);}
        for(int i=0;i<20;i++){float k=dot(d,six[i])/2.267;if(k>a){b=a;a=k;f=0.;}else b=max(b,k);}
        float s=smoothstep(.002,.007,a-b),l=.6+.4*dot(normalize(n),normalize(vec3(-.4,.75,.5)));vec3 c=mix(vec3(.05),mix(vec3(.9,.87,.83),vec3(.022),f),s)*(.32+.72*l*l);
        gl_FragColor=vec4(mix(c,c*vec3(.34,.25,.23),uNight),1.);\n#include <colorspace_fragment>\n}` });
}
const softBlob = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0.6 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.1,.05,.05,o*pow(max(0.,1.-d),1.5));}' });
/** Freie Fläche vor dem Teppich, zur Kamera hin und links der Mitte. Hier liegt der Ball und wird jongliert. Nur beim Dribbeln führt ihn die Figur durchs ganze Zimmer. */
export const PITCH = { x: [-0.6, 0.3], z: [1.58, 1.9] };
/** Der Ball bewegt sich nie von allein, nur durch einen Klick oder die Figur, und kommt immer in PITCH zur Ruhe. */
function football3d(root) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(BALL, 40, 28), leather()), sh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2), softBlob());
  sh.position.y = 0.03; sh.renderOrder = 1; g.add(m, sh); root.add(g); const p = new THREE.Vector3(-0.3, BALL, 1.74), v = new THREE.Vector3(), ax = new THREE.Vector3(), q = new THREE.Quaternion();
  const st = { mesh: m, onBounce: null, shade: sh }, G = 9.8, hit = (s) => s > 0.7 && st.onBounce?.(Math.min(1, s / 4));
  /** Ein Zeitschritt für Höhe und Tempo, k ist der waagerechte Anteil, der übrig bleibt. */
  const fall = (o, h, loud) => { o.vy -= G * h; o.y += o.vy * h; if (o.y < BALL) { o.y = BALL; if (o.vy < -0.5) { if (loud) hit(-o.vy); o.vy *= -0.62; } else o.vy = 0; } return Math.exp(-(o.y > BALL + 0.01 ? 0.1 : 1.5) * h); };
  /** Mit Schwung up so anstoßen, dass der Ball genau bei (x, z) ausrollt: erst den Weg bei Tempo 1 ausrechnen, dann teilen. */
  st.to = (x, z, up) => { x = Math.min(PITCH.x[1], Math.max(PITCH.x[0], x)); z = Math.min(PITCH.z[1], Math.max(PITCH.z[0], z)); const o = { y: p.y, vy: up }; let k = 1, way = 0; for (let n = 0; n < 1500 && k > 0.002; n++) { way += k / 180; k *= fall(o, 1 / 180); } st.held = false; v.set((x - p.x) / way, up, (z - p.z) / way); };
  /** Bricht die Figur mitten im Spiel ab, liegt der Ball wieder an seinem Platz. */
  st.park = () => { if (st.held) { st.held = false; p.set(Math.min(PITCH.x[1], Math.max(PITCH.x[0], p.x)), BALL, Math.min(PITCH.z[1], Math.max(PITCH.z[0], p.z))); v.set(0, 0, 0); } st.nudge = null; };
  st.pos = p; st.held = false; st.nudge = null; st.speed = () => Math.hypot(v.x, v.z);
  st.spin = (a) => m.quaternion.premultiply(q.setFromAxisAngle(ax.set(-1, 0, 0), a));
  /** Um eine kleine Strecke rollen, wenn die Figur den Ball führt. */
  st.roll = (dx, dz) => { const l = Math.hypot(dx, dz); if (l > 1e-5) m.quaternion.premultiply(q.setFromAxisAngle(ax.set(dz / l, 0, -dx / l), l / BALL)); };
  st.update = (dt) => {
    if (st.held) v.set(0, 0, 0); else step(dt);
    m.position.copy(p); sh.position.x = p.x; sh.position.z = p.z; const up = p.y - BALL; sh.scale.setScalar(1 + up * 0.7); sh.material.uniforms.o.value = 0.62 / (1 + up * 2.4);
  };
  const o = { y: BALL, vy: 0 }, step = (dt) => {
    for (let n = 3, h = dt / 3; n--; ) {
      p.x += v.x * h; p.z += v.z * h; o.y = p.y; o.vy = v.y; const f = fall(o, h, true); p.y = o.y; v.set(v.x * f, o.vy, v.z * f);
      const s = Math.hypot(v.x, v.z); if (s < 0.012) v.x = v.z = 0; else { ax.set(v.z / s, 0, -v.x / s); m.quaternion.premultiply(q.setFromAxisAngle(ax, (s * h) / BALL)); }
    }
  };
  return st;
}

/* ---------- Dartscheibe ---------- */
const BOARD = { x: 2.36, y: 1.72, z: -2.222, r: 0.27 }, RING = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
// Radien wie auf einer echten Scheibe, in Anteilen des Bildes: Bullseye, Bull, Triple, Double
const BULL = 0.037, OUTER = 0.075, TRI = [0.46, 0.5], DBL = [0.755, 0.8];
function dartFace() {
  const c = document.createElement('canvas'), N = 768, g = c.getContext('2d'), M = N / 2; c.width = c.height = N; const ring = (a, b, i, col) => { const w = Math.PI / 10, s = i * w - Math.PI / 2 - w / 2; g.beginPath(); g.arc(M, M, b * M, s, s + w); g.arc(M, M, a * M, s + w, s, true); g.closePath(); g.fillStyle = col; g.fill(); };
  g.fillStyle = '#1d1c1e'; g.beginPath(); g.arc(M, M, M, 0, 7); g.fill(); RING.forEach((n, i) => { const dark = i % 2 === 0, a = dark ? '#262427' : '#efe6da', b = dark ? '#e5322d' : '#3d7a48'; ring(OUTER, DBL[0], i, a); ring(...TRI, i, b); ring(...DBL, i, b); });
  g.strokeStyle = '#c9c6c3'; g.lineWidth = 2.2; for (const r of [OUTER, ...TRI, ...DBL]) { g.beginPath(); g.arc(M, M, r * M, 0, 7); g.stroke(); } for (let i = 0; i < 20; i++) { const a = (i + 0.5) * Math.PI / 10; g.beginPath(); g.moveTo(M + Math.cos(a) * OUTER * M, M + Math.sin(a) * OUTER * M); g.lineTo(M + Math.cos(a) * DBL[1] * M, M + Math.sin(a) * DBL[1] * M); g.stroke(); }
  for (const [r, col] of [[OUTER, '#3d7a48'], [BULL, '#e5322d']]) { g.beginPath(); g.arc(M, M, r * M, 0, 7); g.fillStyle = col; g.fill(); }
  g.fillStyle = '#efe6da'; g.font = '700 54px "Gabarito Variable",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; RING.forEach((n, i) => { const a = i * Math.PI / 10 - Math.PI / 2; g.fillText(n, M + Math.cos(a) * 0.9 * M, M + Math.sin(a) * 0.9 * M + 3); });
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Punkte für einen Treffer, x und y in Anteilen des Scheibenradius. */
const points = (x, y) => { const r = Math.hypot(x, y); if (r < BULL) return 50; if (r < OUTER) return 25; if (r > DBL[1]) return 0; const n = RING[((Math.round(Math.atan2(x, y) / (Math.PI / 10)) % 20) + 20) % 20]; return n * (r > TRI[0] && r < TRI[1] ? 3 : r > DBL[0] ? 2 : 1); };
/** Drei Pfeile. throwFrom wirft den nächsten, liegt schon alles in der Scheibe, werden sie erst herausgezogen. */
function dartSet(root, onHit) {
  const M = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide }), steel = M('#8f8a88'), grip = M('#1d1c1e'), wing = M('#e5322d'), mats = [steel, grip, wing].map((m) => [m, m.color.clone()]), list = [], a = new THREE.Vector3(), b = new THREE.Vector3(); let n = 0;
  for (let i = 0; i < 3; i++) { // Spitze zeigt nach -z und liegt im Ursprung
    const g = new THREE.Group(), add = (geo, m, z) => { const o = new THREE.Mesh(geo, m); o.position.z = z; g.add(o); }; add(new THREE.CylinderGeometry(0.0035, 0.0012, 0.045, 8).rotateX(Math.PI / 2), steel, 0.02); add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.065, 12).rotateX(Math.PI / 2), grip, 0.072); add(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8).rotateX(Math.PI / 2), steel, 0.13);
    const f = new THREE.Shape([[0, 0], [0.032, 0.018], [0.032, 0.055], [0, 0.055], [-0.032, 0.055], [-0.032, 0.018]].map((q) => new THREE.Vector2(...q))), w = new THREE.ShapeGeometry(f).rotateX(Math.PI / 2); add(w, wing, 0.14); add(w.clone().rotateZ(Math.PI / 2), wing, 0.14); g.visible = false; g.scale.setScalar(1.25); root.add(g); list.push({ g, t: 9, from: a.clone(), to: a.clone() });
  }
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, toneMapped: false })); tag.scale.set(0.5, 0.25, 1); tag.renderOrder = 5; tag.visible = false; root.add(tag); let life = 0;
  return {
    clear() { for (const d of list) { d.g.visible = false; d.t = 9; } n = 0; },
    throwFrom(p) {
      if (n >= 3) this.clear(); const d = list[n++], s = Math.random() < 0.16 ? 0.02 : 0.26, r = Math.min(0.92, Math.abs((Math.random() + Math.random() + Math.random() - 1.5) * 2 * s * 1.5)), w = Math.random() * 6.283, x = Math.cos(w) * r, y = Math.sin(w) * r; d.from.copy(p); d.to.set(BOARD.x + x * BOARD.r, BOARD.y + y * BOARD.r, BOARD.z); d.t = 0; d.g.visible = true; d.pts = points(x, y); return d.pts;
    },
    update(dt, night) {
      for (const [m, col] of mats) m.color.copy(col).multiplyScalar(1 - night * 0.55);
      for (const d of list) { if (d.t >= 9) continue; const len = d.from.distanceTo(d.to), T = 0.12 + len * 0.075, at = (u, o) => { o.lerpVectors(d.from, d.to, u); o.y += 4 * u * (1 - u) * 0.05 * len; return o; }; d.t += dt; const u = clamp(d.t / T); at(u, d.g.position); a.copy(d.g.position); at(Math.max(0, u - 0.05), b); if (u < 1) d.g.lookAt(root.localToWorld(b.clone())); d.g.rotation.z = u < 1 ? u * 6 : 6;
        if (u >= 1) { d.t = 9; life = 1.5; q.clearRect(0, 0, 256, 128); q.font = '800 96px "Gabarito Variable",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 16; q.lineJoin = 'round'; q.strokeStyle = '#f6f2ee'; q.strokeText(d.pts, 128, 68); q.fillStyle = d.pts > 24 ? '#e5322d' : '#1d1c1e'; q.fillText(d.pts, 128, 68); tx.needsUpdate = true; onHit(d.pts); } }
      life -= dt; tag.visible = life > 0; if (life > 0) { const k = back((1.5 - life) / 0.3) * clamp(life / 0.25); tag.scale.set(0.56 * k + 0.001, 0.28 * k + 0.001, 1); tag.position.set(BOARD.x, BOARD.y + 0.42 + (1.5 - life) * 0.05, BOARD.z + 0.12); }
    },
  };
}

/* ---------- Tag und Abend ---------- */
/** Zwei gebackene Bilder in einem Material, uNight blendet vom Tag in den Abend. */
function dual(day, night, U, bend) {
  const m = propMaterial(day, U, {}, bend), first = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s) => { first(s); s.uniforms.uDusk = { value: night }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDusk;uniform float uNight;').replace('#include <map_fragment>', 'diffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,texture2D(uDusk,vMapUv).rgb,uNight);'); };
  m.customProgramCacheKey = () => 'dual' + key; return m;
}
// Membranen: unten die Bässe mit viel Hub, darüber der Mitteltöner
const PUMP = { decl: 'uniform float uBass;', code: 'transformed.z+=uBass*(transformed.y<.8?.024:.008);' };

const POLA = [[-0.72, 1.93, -0.1], [-0.46, 1.74, 0.07], [-0.74, 1.56, 0.05]]; // Mitte und Drehung auf der Wand
/** Weicher Schatten hinter einem Polaroid. */
const softShade = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(60,32,26,.4)'; g.fillRect(20, 18, 88, 94); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export async function createLounge(scene, calm) {
  const names = ['lounge', 'lrug', 'cones', 'lounge_n', 'lrug_n', 'cones_n', 'lfloor', 'lwall', 'lfloor_n', 'lwall_n'];
  const polas = await Promise.all([0, 1, 2].map((i) => loadTexture(`pola${i}.webp`))), [src, p0, p1, ...tex] = await Promise.all([loadModel('lounge.glb'), loadTexture('../photos/kran-s.webp'), loadTexture('../photos/figuren-s.webp'), ...names.map((n) => loadTexture(n + '.webp'))]), T = Object.fromEntries(names.map((n, i) => [n, tex[i]]));
  const root = new THREE.Group(), U = Object.assign(propUniforms(), { uNight: { value: 0 }, uBass: { value: 0 } }), solid = [], geo = (n) => src.getObjectByName(n).geometry; root.position.x = LX; root.visible = false; scene.add(root);
  const club = createClub(root, LX, calm), add = (o) => { o.frustumCulled = false; root.add(o); return o; };
  for (const n of ['lounge', 'lrug', 'cones']) solid.push(add(new THREE.Mesh(geo(n), club.light(dual(T[n], T[n + '_n'], U, n === 'cones' ? PUMP : undefined)))));
  let clock = 0, pump = 0, bass = 0, test1 = -1, ch = 0; const chan = [football(() => L.onGoal?.()), test, levels(() => Math.max(bass, desk.live * 0.75 * Math.abs(Math.cos(clock * Math.PI * 2)) ** 3))], tv = screen(640, 368, (...a) => chan[club.U.uW.value > 0.5 ? 2 : ch](...a), 14);
  solid.push(add(new THREE.Mesh(geo('tv_screen'), propMaterial(tv.tex, U))));
  const bulb = add(new THREE.Mesh(geo('bulb'), propMaterial(null, U, { color: '#e9dccb' }))), pics = [p0, p1].map((t, i) => { const g = geo('pic' + i); g.computeBoundingBox(); const b = g.boundingBox, r = (b.max.x - b.min.x) / (b.max.y - b.min.y), k = t.image.width / t.image.height; t.repeat.set(Math.min(1, r / k), Math.min(1, k / r)); t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2); const m = add(new THREE.Mesh(g, club.light(propMaterial(t, U)))); solid.push(m); return m.material; });
  // Drei Polaroids zwischen den Bildern und dem Fernseher: Schatten, Foto, Reißzwecke
  POLA.forEach(([x, y, a], i) => {
    const at = new THREE.Matrix4().makeRotationZ(a).setPosition(x, y, -2.29), piece = (g, map, o = {}) => { g.applyMatrix4(at); const n = g.attributes.position.count; g.setAttribute('_grp', new THREE.Float32BufferAttribute(Array(n).fill(PROPS.indexOf('pola' + i)), 1)); g.setAttribute('_piv', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [x, y + 0.1, -2.29]).flat(), 3)); const m = add(new THREE.Mesh(g, club.light(propMaterial(map, U, o)))); solid.push(m); return m; };
    piece(new THREE.PlaneGeometry(0.36, 0.41).translate(0.006, -0.016, 0), softShade(), { transparent: true, depthWrite: false }).renderOrder = 0; const foto = new THREE.PlaneGeometry(0.25, 0.3).translate(0, 0, 0.012); foto.attributes.uv.array.forEach((v, k, l) => k % 2 && (l[k] = 1 - v)); pics.push(piece(foto, polas[i]).material); piece(new THREE.SphereGeometry(0.016, 16, 12).translate(0, 0.128, 0.022), null, { color: '#d62c26' });
  });
  const disc = add(new THREE.Mesh(geo('dartface'), club.light(propMaterial(dartFace(), U, { alphaTest: 0.5 })))); solid.push(disc); pics.push(disc.material);
  // Lichtschein um die Lampe
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,196,120,.85)'); gr.addColorStop(0.35, 'rgba(255,160,90,.28)'); gr.addColorStop(1, 'rgba(255,140,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); bulb.geometry.computeBoundingBox(); bulb.geometry.boundingBox.getCenter(halo.position); halo.position.y -= 0.03; halo.scale.setScalar(1.1); add(halo);
  const plane = (n, order) => { const o = add(new THREE.Mesh(geo(n.replace('_n', '')), club.light(new THREE.MeshBasicMaterial({ map: T[n], transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })))); o.renderOrder = order; return o.material; };
  const day = [plane('lfloor', -1), plane('lwall', -1)], dusk = [plane('lfloor_n', -2), plane('lwall_n', -2)];

  const go = arrow(1, 'Lounge'), home = arrow(-1), ball = football3d(root), darts = dartSet(root, (p) => L.onDart?.(p)), desk = createDesk(), DJ = PROPS.indexOf('dj') * 0.075; root.add(desk.group); scene.add(go.group); root.add(home.group);
  const PAPER = new THREE.Color('#e9e4df'), NIGHT = new THREE.Color(DUSK), on = new THREE.Color('#ffe2b0'), off = new THREE.Color('#e9dccb'), ray = new THREE.Raycaster(), hit = (st, o, x, y) => { ray.setFromCamera({ x, y: -y }, st.camera); return ray.intersectObject(o, false)[0]; };
  const BEATS = [0, 0.5, 1, 1.25, 1.75, 2, 2.5, 3, 3.25, 3.5, 4]; let beat = 0, was = 0;
  const L = {
    root, go, home, ball, desk, club, onPop: null, onBeat: null, onClub: null, clear: new THREE.Color(), night: 0, evening: false, onGoal: null, onDart: null,
    skip: () => { U.uIn.value = END + 9; },
    at(st, x, y) {
      if (hit(st, home.mesh, x, y)) return 'home'; const b = hit(st, ball.mesh, x, y), p = pick(st, solid, x, y); if (b && b.distance < p.d + 0.05) return 'l:ball';
      return p.g < 0 ? null : 'l:' + PROPS[p.g];
    },
    hit: (name) => { U.uHot.value = PROPS.indexOf(name); U.uHit.value = 0; },
    /** Klick auf den Ball: hüpft zu einer anderen Stelle der Ballfläche, möglichst weit an der Figur (who) vorbei. */
    kick(who) {
      if (ball.nudge) return ball.nudge(); const b = ball.pos; let best = -1, to = [b.x, b.z];
      for (let i = 0; i < 24; i++) { const x = mix(...PITCH.x, Math.random()), z = mix(...PITCH.z, Math.random()), dx = x - b.x, dz = z - b.z, l = Math.hypot(dx, dz); if (l < 0.3) continue; const u = who ? clamp(((who.x - b.x) * dx + (who.z - b.z) * dz) / (l * l)) : 0, free = who ? Math.min(0.45, Math.hypot(b.x + dx * u - who.x, b.z + dz * u - who.z)) : 0.45, score = free * 3 + Math.min(l, 0.6) + Math.random() * 0.2; if (score > best) { best = score; to = [x, z]; } }
      ball.to(...to, 2.9 + Math.random() * 0.7);
    },
    /** Pfeil auf die Scheibe werfen, gibt die Punkte zurück. */
    dart: (from) => darts.throwFrom(from), clearDarts: () => darts.clear(),
    /** Ein Klick wirft von der Kamera aus. */
    click: () => { L.hit('dart'); darts.throwFrom(new THREE.Vector3(BOARD.x - 0.3, 1.3, 2.6)); },
    /** Spiel auf den Fernseher legen, für den Mitspieler auf der Couch. */
    play() { ch = 0; test1 = -1; },
    /** Nächster Sender: Fußballspiel oder Testbild. */
    zap() { ch = ch === 0 ? 1 : 0; test1 = -1; L.hit('tv'); return ch; },
    game() { ch = 0; test1 = -1; L.hit('console'); },
    /** Basstest: die Membranen pumpen, der Fernseher zeigt den Pegel. */
    bass() { if (test1 >= 0) return; was = ch; ch = 2; test1 = 0; beat = 0; },
    /** Klick aufs Pult: an einem der Teller scratchen. */
    scratch() { L.hit('dj'); desk.scratch(Math.random() < 0.5 ? 0 : 1, 0.45); },
    light() { L.evening = !L.evening; L.hit('lamp'); return L.evening; },
    update(t, dt, e, inRoom) {
      go.update(t, dt, inRoom); home.update(t, dt, e > 0.9); { const d = 1 - club.U.uW.value * 0.62 * (1 - club.U.uFlash.value); home.mesh.material[0].color.multiplyScalar(d); home.mesh.material[1].color.set('#a81d1c').multiplyScalar(d); } const vis = e > 0.001; root.visible = vis; if (!vis) { L.glow = 0; club.off(); return; }
      if (e > 0.35) { const a = Math.floor((U.uIn.value - 0.1) / 0.075); U.uIn.value += dt * 0.95; const b = Math.floor((U.uIn.value - 0.1) / 0.075); if (b > a && b >= 0 && b < PROPS.length) L.onPop?.(); }
      U.uHit.value += dt; clock = t; tv.tick(t); const k = clamp((U.uIn.value - 0.1) / 0.9), want = L.evening ? 1 : 0; L.night += (want - L.night) * Math.min(1, calm ? 1 : dt * 5); if (Math.abs(want - L.night) < 0.004) L.night = want;
      // Beim Auflegen übernimmt das Clublicht. Erst wird es dunkel, dann wechseln die Texturen zurück auf den Tag, damit nichts aufblitzt.
      const live = desk.live > 0; if (live !== club.on) { if (live) ch = 0; L.onClub?.(live); } club.update(dt, live, desk.live >= 1); const w = club.U.uW.value, n = L.night * (1 - clamp(club.k * 2.5 - 1.5)), dim = Math.max(n, w * 0.95 * (1 - club.U.uFlash.value)); U.uNight.value = n; L.shade = n;
      L.glow = Math.max(n, w) * clamp(e * 1.6 - 0.6); club.tint(L.clear.copy(PAPER).lerp(NIGHT, n));
      for (const m of day) m.opacity = k * (1 - n); for (const m of dusk) { m.opacity = k * n; m.visible = n > 0; } halo.material.opacity = n * 0.75 * k * (1 - w); bulb.material.color.copy(off).lerp(on, n).multiplyScalar(1 - w * 0.8); for (const m of pics) m.color.setRGB(1 - n * 0.55, 1 - n * 0.66, 1 - n * 0.7);
      if (test1 >= 0) { test1 += dt; while (beat < BEATS.length && test1 >= BEATS[beat]) { bass = 1; L.onBeat?.(beat); L.hit(beat % 2 ? 'spkR' : 'spkL'); beat++; } if (test1 > 4.8) { test1 = -1; ch = was; } }
      if (club.k > 0.9 && Math.floor(t * 2) !== pump) { pump = Math.floor(t * 2); bass = Math.max(bass, 0.45); } bass *= Math.exp(-dt * 7); U.uBass.value = bass * Math.sin(t * 60) * 0.5 + bass * 0.6;
      darts.update(dt, dim); { const y = clamp((U.uIn.value - DJ) / 0.75) - 1; desk.update(t, dt, dim, 1 + 2.9 * y ** 3 + 1.9 * y * y); } ball.mesh.scale.setScalar(Math.max(0.001, back((U.uIn.value - 0.9) / 0.6))); ball.mesh.material.uniforms.uNight.value = dim; ball.shade.visible = U.uIn.value > 1.3; ball.update(dt);
    },
  };
  ball.update(0); return L;
}

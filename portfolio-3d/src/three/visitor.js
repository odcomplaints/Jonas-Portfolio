// Jonas in den Nachbarräumen: kommt kurz nach der Kamera hereingelaufen und beschäftigt sich dort, bis man wieder geht.
// Jede Beschäftigung ist ein Generator: jedes yield wartet ein Bild ab und liefert die vergangene Zeit.
// Alle Orte gelten innerhalb des Raums (x, z), Blickrichtung 0 zeigt zur Kamera.
import * as THREE from 'three';
import { Figure, POSES, blendPose } from './figure.js';
import { walk, STRIDE } from './break.js';
import { PITCH } from './lounge.js';
import { DESK } from './dj.js';
import { LANE, RAILING, createSparks } from './skate.js';

const PI = Math.PI, TAU = 2 * PI, clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, S = POSES.stand;
const ease = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, near = (a, b) => a + Math.round((b - a) / TAU) * TAU;
const rand = (a, b) => a + Math.random() * (b - a), one = (l) => l[Math.floor(Math.random() * l.length)];
const keys = (t, k) => { let i = k.length - 1; while (i && t < k[i][0]) i--; const a = k[i], b = k[i + 1]; return b ? blendPose(a[1], b[1], ease(t, a[0], b[0])) : a[1]; };

/* ---------- Haltungen ---------- */
const CHILL = { ...S, hip: [0.03, 0.59, 0], torso: [-0.03, 0, -0.04], head: [-0.08, 0, 0.09] };
const JOY = { ...S, torso: [-0.1, 0, 0], head: [-0.2, 0, 0], hl: [0.32, 1.32, 0.05], hr: [-0.32, 1.32, 0.05], hlr: [PI, 0, 0.3], hrr: [PI, 0, -0.3], pl: [1, -0.2, 0], pr: [-1, -0.2, 0] };
const FLEX = { ...S, torso: [-0.07, 0, 0], head: [-0.06, 0.12, 0.08], hl: [0.33, 1.2, 0.05], hr: [-0.33, 1.2, 0.05], hlr: [PI, 0, 0.35], hrr: [PI, 0, -0.35], pl: [1, -0.25, 0], pr: [-1, -0.25, 0] };
const TRAP = { ...S, leg: [0.246], hip: [0.03, 0.58, 0], torso: [-0.02, 0.12, 0], head: [-0.06, 0, 0.08], fr: [-0.06, 0.32, 0.27], frr: [-0.1, 0, 0], fl: [0.12, 0.075, 0], hl: [0.27, 0.6, -0.02], hr: [-0.27, 0.6, 0.02], hlr: [0, 0.4, -0.6], hrr: [0, -0.4, 0.6] };
const AIM = { ...S, torso: [0.04, 0.3, 0], head: [-0.06, -0.3, 0], hr: [-0.13, 1.17, 0.3], hrr: [-2.6, 0, 0], pr: [-0.7, -0.8, 0.1], hl: [0.28, 0.55, 0.02], fr: [-0.1, 0.075, 0.13], fl: [0.13, 0.075, -0.09] };
const WIND = { ...AIM, hr: [-0.15, 1.18, 0.15], hrr: [-3, 0, 0] }, FLY = { ...AIM, torso: [0.12, 0.2, 0], head: [-0.14, -0.2, 0], hr: [-0.12, 1.14, 0.46], hrr: [-1.6, 0, 0] };
// Das Sofa ist tief: Oberschenkel liegen auf dem Polster, die Füße baumeln vor der Kante
const COUCH = { ...POSES.sit, leg: [0.3], hip: [0, 0.71, 0], torso: [-0.12, 0.24, 0], head: [0.05, 0.46, 0], fl: [0.12, 0.38, 0.38], fr: [-0.12, 0.38, 0.38], flr: [0.12, 0.12, 0], frr: [0.12, -0.12, 0], kl: [0.1, 1, 0.8], kr: [-0.1, 1, 0.8], hl: [0.13, 0.88, 0.33], hr: [-0.05, 0.88, 0.36], hlr: [-1.5, 0, 0.5], hrr: [-1.5, 0, -0.5], pl: [1, -0.6, -0.2], pr: [-1, -0.6, -0.2] };
const LEAN = { ...COUCH, torso: [0.22, 0.24, 0], head: [-0.16, 0.42, 0], hl: [0.13, 0.9, 0.46], hr: [-0.05, 0.9, 0.48] }, GOAL = { ...COUCH, torso: [-0.16, 0.2, 0], head: [-0.14, 0.3, 0], hl: [0.34, 1.36, 0.1], hr: [-0.34, 1.36, 0.1], hlr: [PI, 0, 0.3], hrr: [PI, 0, -0.3], pl: [1, -0.2, 0], pr: [-1, -0.2, 0] };
const LOOKUP = { ...S, torso: [-0.03, 0, 0], head: [-0.16, 0, 0.05], hr: [-0.12, 1.2, 0.37], hrr: [-2.6, 0, 0], pr: [-0.8, -0.6, 0], hl: [0.2, 0.62, 0.09], hlr: [0, 0.5, -1.1], pl: [1, 0, -0.4] };
const SHOOT = { ...S, hip: [0, 0.55, 0], leg: [0.246], torso: [0.24, 0, 0], head: [-0.12, 0, 0.1], hl: [0.1, 1.0, 0.36], hr: [-0.1, 1.0, 0.36], hlr: [-1.6, 0, 0.3], hrr: [-1.6, 0, -0.3], pl: [1, -0.6, 0], pr: [-1, -0.6, 0] };

/* ---------- Skateboard ---------- */
const DECK = 0.128;
function skateboard() {
  const g = new THREE.Group(), L = 0.36, W = 0.105, pos = [], uv = [], idx = [], nx = 40, nz = 10, M = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  // Brett: oben schwarz, unten rot, Spitze und Ende hochgebogen
  const h = (x) => { const k = Math.max(0, Math.abs(x) - 0.24); return k * k * 3.4; };
  for (const top of [1, 0]) for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = (i / nx) * 2 * L - L, q = Math.max(0, (Math.abs(x) - (L - W)) / W), w = W * Math.sqrt(Math.max(0, 1 - q * q)), z = ((j / nz) * 2 - 1) * w; pos.push(x, h(x) + (top ? 0.008 : -0.008) - (1 - Math.abs(j / nz - 0.5) * 2) * 0.004, z); uv.push(i / nx, j / nz); }
  const N = (nx + 1) * (nz + 1), part = [[], []]; for (const s of [0, 1]) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = s * N + i * (nz + 1) + j, b = a + 1, c = a + nz + 1, d = c + 1; part[s].push(...(s ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
  for (let i = 0; i < nx; i++) for (const j of [0, nz]) { const a = i * (nz + 1) + j, c = a + nz + 1; part[1].push(...(j ? [a, c, a + N, c, c + N, a + N] : [a, a + N, c, c, a + N, c + N])); }
  part.forEach((p, s) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(p); q.computeVertexNormals(); g.add(new THREE.Mesh(q, M(s ? '#e5322d' : '#232225', s ? 0.5 : 0.95))); });
  const steel = M('#a9a6a3', 0.4), wheel = M('#f4f0eb', 0.6), wheels = [];
  for (const x of [-0.215, 0.215]) { g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), steel))); g.children.at(-1).position.set(x, -0.024, 0); const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.17, 10).rotateX(PI / 2), steel); ax.position.set(x, -0.043, 0); g.add(ax); for (const z of [-0.075, 0.075]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.034, 20).rotateX(PI / 2), wheel); w.position.set(x, -0.043, z); g.add(w); wheels.push(w); } }
  return { g, wheels };
}
function gamepad() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f4f1ee', roughness: 0.5 }), add = (geo, x, y, z, rz = 0, c = m) => { const o = new THREE.Mesh(geo, c); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); };
  add(new THREE.CapsuleGeometry(0.028, 0.07, 6, 14).rotateZ(PI / 2), 0, 0, 0); for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(0.021, 0.045, 6, 12).rotateX(PI / 2), s * 0.052, 0, -0.032); add(new THREE.SphereGeometry(0.01, 10, 8), 0.03, 0.03, 0, 0, new THREE.MeshStandardMaterial({ color: '#e5322d' })); return g;
}

/* ---------- Räume ---------- */
// from: von wo er kommt, block: runde Hindernisse [x, z, Radius]
const ROOM = {
  lounge: { from: [-6.6, 2.75], hello: [-0.95, 1.2], block: [[-2.27, 1.36, 0.52], [-2.13, 0.3, 0.8], [-1.93, -0.72, 0.8], [2.78, -1.62, 0.42], [-0.68, -1.84, 0.5], [1.94, -1.84, 0.5]] },
  studio: { from: [6.6, LANE], hello: [-1.45, LANE], block: [...RAILING.feet.map((x) => [x, LANE, 0.34]), [2.05, 0.35, 0.52], [-2.45, -0.1, 0.65], [-1.98, -0.95, 0.5], [-0.76, 1.38, 0.24], [2.62, -1.82, 0.6]] },
};

/** Ums DJ-Pult herum: liegt es zwischen a und b, gibt das den nächsten Eckpunkt des kürzesten Wegs außen herum zurück. */
const HX = DESK.w / 2, HZ = DESK.d / 2, CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [DESK.x + x * (HX + 0.4), DESK.z + z * (HZ + 0.4)]);
const inDesk = ([x, z], m = 0.28) => Math.abs(x - DESK.x) < HX + m && Math.abs(z - DESK.z) < HZ + m, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const crosses = (a, b) => { for (let i = 1; i < 24; i++) if (inDesk([mix(a[0], b[0], i / 24), mix(a[1], b[1], i / 24)])) return true; return false; };
function detour(a, b) {
  if (inDesk(a) || inDesk(b) || !crosses(a, b)) return null; let best = null, min = 99;
  CORNER.forEach((p, i) => { if (crosses(a, p)) return; for (const q of [p, CORNER[(i + 1) % 4], CORNER[(i + 3) % 4]]) { if (crosses(q, b)) continue; const l = dist(a, p) + dist(p, q) + dist(q, b); if (l < min) { min = l; best = dist(a, p) < 0.1 ? q : p; } } });
  return best;
}

export function createVisitor(scene, X) {
  const fig = new Figure(), me = { x: 0, z: 0, y: 0, yaw: 0, d: 0, amp: 0, tilt: 0 }, board = skateboard(), sparks = createSparks(), pad = gamepad(), group = new THREE.Group(); group.add(fig.root, board.g, sparks.mesh); fig.root.add(pad); scene.add(group); fig.root.traverse((m) => (m.frustumCulled = false)); group.visible = false; pad.visible = false; board.g.visible = false;
  const hemi = new THREE.HemisphereLight('#ffffff', '#b9a79c', 2.3), key = new THREE.DirectionalLight('#fff1e6', 1.9), rim = new THREE.DirectionalLight('#ffffff', 0.7), lamp = new THREE.PointLight('#ffb469', 0, 0, 1.6); scene.add(hemi, key, rim, key.target, rim.target, lamp);
  const shade = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.1,.05,.045,o*pow(max(0.,1.-d),1.6));}' })); m.renderOrder = 2; group.add(m); return m; }, blob = shade(0.85, 0.85), under = shade(1.05, 0.42);
  const body = new THREE.Box3(), tmp = new THREE.Vector3(), day = { hemi: new THREE.Color('#ffffff'), dusk: new THREE.Color('#8d83a8'), club: new THREE.Color('#ff8f86'), red: new THREE.Color('#ff3226') };
  let side = null, script = null, wait = 0, shown = S, from = S, m = 1, blend = 0.25, target = S, flat = 1, hi = 0, bag = [], last = '', R = null, cam = null;
  const own = new Set([group, hemi, key, rim, lamp, key.target, rim.target]), st = { fig, onCue: null, here: false, owns: (o) => own.has(o) }, cue = (n, v) => st.onCue?.(n, v);
  // Kopfhörer, sitzen nur beim Auflegen auf dem Kopf
  const phones = new THREE.Group(); let phonesOn = 0, phonesK = 0; {
    const M = (c, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), band = new THREE.Mesh(new THREE.TorusGeometry(0.306, 0.016, 12, 48, PI).scale(1, 1.06, 1.7), M('#1d1c1e')); phones.add(band);
    for (const s of [-1, 1]) for (const [r, h, x, c] of [[0.088, 0.05, 0.275, '#1d1c1e'], [0.075, 0.03, 0.31, '#e5322d'], [0.034, 0.012, 0.328, '#efe6da']]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, h, 36).rotateZ(-s * PI / 2), M(c)); o.position.set(s * x, -0.01, 0); phones.add(o); }
    phones.position.set(0, 0.2, 0); phones.visible = false; fig.head.add(phones); phones.traverse((o) => (o.frustumCulled = false));
  }
  const cut = (b = 0.25) => { from = shown; m = 0; blend = b; }, show = (p) => { target = p; };

  /* ---------- Bausteine ---------- */
  /** Zu einem Ort gehen, der sich auch bewegen darf. */
  function* go(where, { v = 1.2, near: close = 0.05, max = 9 } = {}) {
    cut(0.2); let speed = 0; const get = typeof where === 'function' ? where : () => where;
    for (let t = 0; t < max; ) {
      const dt = yield, [gx, gz] = get(); t += dt; let dx = gx - me.x, dz = gz - me.z; const D = Math.hypot(dx, dz); if (D < close) break;
      const via = side === 'lounge' ? detour([me.x, me.z], [gx, gz]) : null; if (via) { dx = via[0] - me.x; dz = via[1] - me.z; }
      // Liegt etwas im Weg, zuerst einen Punkt daneben ansteuern
      if (!via) for (const [x, z, r] of side === 'lounge' ? [...ROOM.lounge.block, [R.ball.pos.x, R.ball.pos.z, 0.34]] : ROOM[side].block) { const ux = dx / D, uz = dz / D, px = x - me.x, pz = z - me.z, s = px * ux + pz * uz, q = px * uz - pz * ux; if (s > 0 && s < D && Math.abs(q) < r && Math.hypot(gx - x, gz - z) > r * 0.8) { const k = (q > 0 ? -1 : 1) * r * 1.12; dx = px + uz * k; dz = pz - ux * k; break; } }
      const want = near(Math.atan2(dx, dz), me.yaw), off = want - me.yaw, l = Math.hypot(dx, dz) || 1; me.yaw += off * Math.min(1, dt * 9);
      const goal = v * clamp(0.25 + D / 0.45) * Math.max(0.12, Math.cos(Math.min(1.5, Math.abs(off)))); speed += (goal - speed) * Math.min(1, dt * 7); const step = Math.min(D, speed * dt); me.x += (dx / l) * step; me.z += (dz / l) * step;
      const was = Math.floor(me.d / STRIDE + 0.5), run = Math.max(1, v / 1.5); me.d += step / run; if (Math.floor(me.d / STRIDE + 0.5) !== was) cue('step', 0.4); show(walk(me.d, Math.min(1.25, clamp(speed / 0.9) * (0.75 + run * 0.25))));
    }
  }
  /** Auf der Stelle drehen. */
  function* face(yaw) { const a = me.yaw, b = near(yaw, a), T = 0.18 + Math.abs(b - a) * 0.16; if (Math.abs(b - a) < 0.06) return; cut(0.15); for (let t = 0; t < T; ) { t += yield; me.yaw = mix(a, b, ease(t, 0, T)); show(walk(me.d + t * 0.9, 0.35 * Math.sin(clamp(t / T) * PI))); } }
  /** Haltung für eine Zeit, p darf eine Funktion der Zeit sein. */
  function* hold(p, T, b = 0.25) { cut(b); const f = typeof p === 'function' ? p : () => p; for (let t = 0; t < T; ) { t += yield; show(f(t)); } }
  function* pause(T) { yield* hold((t) => ({ ...CHILL, head: [-0.08 + Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.9) * 0.25, 0.08] }), T, 0.35); }
  function* wave() { yield* face(Math.atan2(cam.x - me.x, cam.z - me.z)); cue('hey'); yield* hold((t) => ({ ...POSES.wave, head: [-0.13, 0, -0.08], hr: [-0.42 + Math.sin(t * 11) * 0.05, 1.22, 0.12] }), 1.5); }

  /* ---------- Wohnzimmer ---------- */
  /** Mit der Sohle auf dem Ball stehen bleiben. */
  function* trap() { const b = R.ball.pos; yield* face(Math.atan2(b.x - me.x, b.z - me.z)); R.ball.held = false; yield* hold(TRAP, 1.1, 0.2); }
  /** Den Ball am Fuß einmal quer durchs Zimmer führen: am Fernseher vorbei, ums DJ-Pult, über den Teppich und zurück nach vorn. */
  function* dribble() {
    const b = R.ball.pos, home = [rand(-0.5, 0.15), rand(1.66, 1.82)], via = [[0.95, 1.35], [1.85, 0.85], [1.95, -0.45], [1.25, -0.98], [0.15, -0.98], [-0.8, -0.7], [-1.06, 0.4]]; if (Math.random() < 0.5) via.reverse();
    const path = new THREE.CatmullRomCurve3([[b.x, b.z], ...via, home].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), L = path.getLength(), t0 = path.getTangentAt(0), P = new THREE.Vector3(), LAG = 0.34;
    // Punkt nach s Metern, vor dem Start geradeaus nach hinten verlängert
    const on = (s) => (s < 0 ? P.set(b0.x + t0.x * s, 0, b0.z + t0.z * s) : path.getPointAt(Math.min(1, s / L), P)), b0 = { x: b.x, z: b.z };
    yield* go([b0.x - t0.x * LAG, b0.z - t0.z * LAG], { v: 1.5, near: 0.05, max: 6 }); yield* face(Math.atan2(t0.x, t0.z)); if (Math.hypot(b.x - b0.x, b.z - b0.z) > 0.05) return; // inzwischen weggeklickt
    cut(0.2); R.ball.held = true; let s = 0, v = 0, n = Math.floor(me.d / STRIDE + 0.5), tap = 9, hop = -1; R.ball.nudge = () => { if (hop < 0) hop = 0; };
    const m0 = { x: me.x - (b0.x - t0.x * LAG), z: me.z - (b0.z - t0.z * LAG) };
    while (s < L - 0.01) {
      const dt = yield, left = L - s; v += (Math.min(1.45, 0.25 + left * 1.6) - v) * Math.min(1, dt * 4); s = Math.min(L, s + v * dt); tap += dt; const lead = Math.min(L - s, 0.13 * Math.sin(clamp(tap / 0.4) * PI) * clamp(v)); on(s + lead); const { x, z } = P;
      // Ein Klick auf den Ball lupft ihn im Lauf kurz hoch
      if (hop >= 0) { hop += dt / 0.7; if (hop > 1) { hop = -1; cue('bounce', 0.5); } } const rug = x > -1.3 && x < 1.72 && z > -0.7 && z < 1.4 ? 0.02 : 0;
      R.ball.roll(x - b.x, z - b.z); b.x = x; b.z = z; b.y += (0.125 + rug + (hop > 0 ? 4 * hop * (1 - hop) * 0.75 : 0) - b.y) * Math.min(1, dt * 22);
      on(s - LAG); const k = 1 - clamp(s / 0.4); me.x = P.x + m0.x * k; me.z = P.z + m0.z * k; me.yaw += (near(Math.atan2(b.x - me.x, b.z - me.z), me.yaw) - me.yaw) * Math.min(1, dt * 12); me.d += (v * dt) / 1.1; const w = Math.floor(me.d / STRIDE + 0.5); if (w !== n) { n = w; tap = 0; cue('kick', 0.25); }
      const q = walk(me.d, clamp(v) * 0.95); show({ ...q, torso: [q.torso[0] + 0.1, q.torso[1], q.torso[2]], head: [hop > 0 ? -0.05 : 0.18, 0, 0] });
    }
    R.ball.nudge = null; yield* trap(); if (Math.random() < 0.4) yield* juggle();
  }
  /** Ball hochhalten: Fuß, Knie, Schulter und Kopf, dazwischen Tricks. Zum Schluss tropft er vor den Füßen ab. */
  function* juggle() {
    const b = R.ball.pos; yield* go(() => [b.x - 0.05, b.z - 0.36], { v: 1.6, near: 0.08, max: 5 }); yield* face(0.15); if (Math.hypot(b.x - me.x, b.z - me.z) > 0.8) return;
    // Wo der Ball am Körper liegt [x, y, z] und wie hoch er danach fliegt. Bei Tricks: hold = so lange balancieren, spin = Drehung unter dem Ball, orbit = Fuß kreist um den Ball
    const AT = { foot: [0.1, 0.33, 0.36, 0.42], knee: [0.1, 0.8, 0.26, 0.3], head: [0, 1.64, 0.1, 0.24], arm: [0.27, 1.2, 0.02, 0.3] }, F = 'foot', K = 'knee', H = 'head', A = 'arm';
    const SETS = [[K, K, F], [H, H, H, F], [A, A, F], [F, [H, { hold: 1.5 }], F], [[F, { spin: 1 }], F], [[F, { orbit: 1 }], F], [[F, { hold: 1.1 }], F], [K, A, H, A, K, F], [[F, { orbit: 1 }], F, [F, { spin: 1 }], F]];
    const plan = [F, F, ...SETS.map((q) => [Math.random(), q]).sort((p, q) => p[0] - q[0]).slice(0, 4).flatMap(([, q]) => [...q, F]), F].map((q) => (Array.isArray(q) ? { k: q[0], ...q[1] } : { k: q }));
    cut(0.15); R.ball.held = true; const p0 = { x: b.x, y: b.y, z: b.z }, GR = 13, yaw = me.yaw, at = (i) => { const [x, y, z, h] = AT[plan[i].k]; return [i % 2 ? -x : x, y, z, h]; }; let first = 0;
    const touch = (kind, L, k) => { // Haltung im Moment der Berührung, k blendet aus der Grundstellung
      const s = L ? 1 : -1, P = { hip: [-s * 0.025 * k, 0.575, 0], torso: [0.08, -s * 0.12 * k, 0], fl: [0.115, 0.075, 0], fr: [-0.115, 0.075, 0], flr: [0, 0.1, 0], frr: [0, -0.1, 0] }, f = L ? 'fl' : 'fr';
      if (kind === H) { P.hip = [0, 0.545 + 0.05 * k, 0]; P.torso = [0.08 - 0.12 * k, 0, 0]; } else if (kind === A) { P.hip = [-s * 0.03 * k, 0.55 + 0.04 * k, 0]; P.torso = [0.04, 0, s * 0.12 * k]; } else if (kind === K) { P[f] = [s * 0.105, 0.075 + 0.33 * k, 0.17 * k]; P[f + 'r'] = [0.35 * k, s * 0.1, 0]; } else { P[f] = [s * mix(0.115, 0.1, k), 0.075 + 0.14 * k, 0.31 * k]; P[f + 'r'] = [-0.15 * k, s * 0.1, 0]; } return P; };
    const put = (x, y, z) => { const c = Math.cos(yaw), s = Math.sin(yaw), q = ease(first, 0, 0.2); b.x = mix(p0.x, me.x + x * c + z * s, q); b.z = mix(p0.z, me.z - x * s + z * c, q); b.y = mix(p0.y, y, q); };
    for (let i = 0; i < plan.length - 1 && R.ball.held; i++) {
      const it = plan[i], L = i % 2 === 0, A0 = at(i), B0 = at(i + 1);
      if (it.hold) { cue('grab', 0.4); for (let t = 0; t < it.hold && R.ball.held; ) { // auf Kopf oder Fuß balancieren
        const dt = yield; t += dt; if (!R.ball.held) break; const w = Math.sin(t * 5) * 0.025, soft = Math.exp(-t * 9) * -0.05, on = it.k === H, foot = [(L ? 1 : -1) * 0.1 + w * 0.5, 0.24 + soft, 0.33]; put(A0[0] + w * (on ? 0.8 : 0.5), A0[1] + soft + (on ? 0 : 0.025), A0[2]); const P = touch(it.k, L, 1); if (!on) P[L ? 'fl' : 'fr'] = foot; else P.hip = [w * 0.7, 0.585 + soft, 0];
        show({ ...S, leg: [0.246], ...P, torso: [on ? -0.03 : 0.04, 0, w * 1.5], head: on ? [-0.1, 0, -w] : [0.24, 0, 0], hl: [0.46, 0.98 + w * 2, 0.04], hr: [-0.46, 0.98 - w * 2, 0.04], hlr: [0, 0, 1.2], hrr: [0, 0, -1.2], pl: [0.3, -1, -0.4], pr: [-0.3, -1, -0.4] }); } if (!R.ball.held) break; }
      const top = Math.max(A0[1], B0[1]) + (it.spin ? 1.35 : it.orbit ? 0.62 : A0[3]), up = Math.sqrt((2 * (top - A0[1])) / GR), T = up + Math.sqrt((2 * (top - B0[1])) / GR); cue('kick', it.k === F ? 0.5 : 0.3); if (it.spin) cue('whoosh', 0.3);
      for (let t = 0; t < T && R.ball.held; ) {
        const dt = yield; t += dt; first += dt; if (!R.ball.held) break; const u = Math.min(1, t / T), y = top - (GR * (Math.min(t, T) - up) ** 2) / 2, x = mix(A0[0], B0[0], it.orbit ? ease(u, 0.75, 1) : u), z = mix(A0[2], B0[2], u); put(x, y, z); R.ball.spin(dt * 7);
        const out = 1 - ease(t, 0, 0.17), into = ease(t, T - 0.19, T), high = clamp((y - 0.7) / 0.9), P = out > into ? touch(it.k, L, out) : touch(plan[i + 1].k, !L, into); let head = [mix(0.22, -0.34, high), 0, 0], arms = 0;
        if (it.spin) { const r = ease(t, 0.16, T - 0.2); me.yaw = yaw + (L ? 1 : -1) * TAU * r; arms = Math.sin(r * PI); P.hip = [0, 0.575 + arms * 0.02, 0]; if (r > 0.02 && r < 0.98) { const st = Math.sin(r * PI * 4) * 0.05; P.fl = [0.1, 0.075 + Math.max(0, st), 0]; P.fr = [-0.1, 0.075 + Math.max(0, -st), 0]; } head = [-0.2 * high, 0, 0]; }
        if (it.orbit) { const r = ease(t, 0.05, T * 0.8), a = r * TAU, e = L ? 1 : -1, live = Math.sin(clamp(t / (T * 0.86)) * PI) ** 0.5; const f = [e * (0.1 + Math.sin(a) * 0.23), mix(0.215, 0.48 - Math.cos(a) * 0.24, live), 0.32 + Math.sin(a) * 0.02], back = ease(t, T * 0.8, T * 0.95); P[L ? 'fl' : 'fr'] = f.map((v, n) => mix(v, [e * 0.115, 0.075, 0][n], back)); P.torso = [-0.06, -e * 0.12, 0]; P.hip = [-e * 0.03, 0.58, 0]; arms = 0.7 * live; head = [0.12, 0, 0]; }
        show({ ...S, leg: [0.246], ...P, head, hl: [0.38 + arms * 0.06, 0.72 + high * 0.08 + arms * 0.2, 0.1], hr: [-0.38 - arms * 0.06, 0.72 + high * 0.08 + arms * 0.2, 0.1] });
      }
      if (it.spin && R.ball.held) me.yaw = yaw;
    }
    if (!R.ball.held) return yield* pause(0.8);
    cue('kick', 0.4); R.ball.to(me.x + 0.02, me.z + 0.38, 0.9); yield* hold({ ...S, head: [0.2, 0, 0] }, 0.75, 0.2); yield* hold(JOY, 0.7);
  }
  function* darts() {
    const b = R.ball.pos; yield* go(() => [2.3, Math.hypot(b.x - 2.3, b.z - 0.35) < 0.42 ? b.z - 0.42 : 0.35]); yield* face(PI); // Platz lassen, wenn der Ball dort liegt
    let sum = 0; R.clearDarts();
    for (let n = 0; n < 3; n++) {
      cut(0.25); let sent = false; for (let t = 0; t < 1.35; ) { t += yield; show(keys(t, [[0, AIM], [0.45, AIM], [0.72, WIND], [0.78, WIND], [0.9, FLY], [1.1, FLY], [1.35, S]])); if (!sent && t > 0.86) { sent = true; sum += R.dart(new THREE.Vector3(me.x + 0.12, 1.2, me.z - 0.46)); cue('whoosh', 0.25); } }
    }
    if (sum > 50) { cue('done', 0.6); yield* face(0.2); yield* hold((t) => ({ ...JOY, hip: [0, 0.6, 0] }), 1.1); } else yield* pause(0.9);
  }
  /** Auf der Couch eine Runde zocken. */
  function* play() {
    const A = [-1.27, -0.2], B = [-1.69, -0.33]; yield* go(A); yield* face(1.36); cut(0.4); cue('land2');
    for (let t = 0; t < 0.75; ) { t += yield; const k = ease(t, 0.1, 0.7); me.x = mix(A[0], B[0], k); me.z = mix(A[1], B[1], k); show(keys(t, [[0, S], [0.3, POSES.rise], [0.75, COUCH]])); }
    R.play(); cue('arcade'); pad.visible = true; let win = 0; R.onGoal = () => { win = 1.3; cue('done', 0.5); };
    const T = rand(9, 13); cut(0.2); for (let t = 0; t < T; ) { const dt = yield; t += dt; win -= dt; const k = 0.5 + 0.5 * Math.sin(t * 0.7), p = blendPose(COUCH, LEAN, ease(k)), j = Math.sin(t * 17) * 0.006; p.hl = [p.hl[0], p.hl[1] + j, p.hl[2]]; p.hr = [p.hr[0], p.hr[1] - j, p.hr[2]]; p.torso = [p.torso[0], p.torso[1], Math.sin(t * 1.9) * 0.05]; p.head = [p.head[0], p.head[1], Math.sin(t * 1.9 + 0.6) * 0.06]; const kick = Math.sin(t * 2.6) * 0.05; p.fl = [0.12, 0.38 + Math.max(0, kick) * 0.4, 0.38 + kick]; p.fr = [-0.12, 0.38 + Math.max(0, -kick) * 0.4, 0.38 - kick]; p.flr = [0.12 - kick * 3, 0.12, 0]; p.frr = [0.12 + kick * 3, -0.12, 0]; const g = ease(win, 0, 0.25) * ease(1.3 - win, 0, 0.2); show(g > 0 ? blendPose(p, { ...GOAL, fl: p.fl, fr: p.fr, flr: p.flr, frr: p.frr, hl: [GOAL.hl[0], GOAL.hl[1] + Math.sin(t * 14) * 0.03, 0.1] }, g) : p); if (Math.random() < dt * 3) cue('key', 0.5); }
    R.onGoal = null; pad.visible = false; cut(0.35); for (let t = 0; t < 0.7; ) { t += yield; const k = ease(t, 0.05, 0.65); me.x = mix(B[0], A[0], k); me.z = mix(B[1], A[1], k); show(keys(t, [[0, COUCH], [0.35, POSES.rise], [0.7, S]])); }
  }
  /** Hinter dem Pult auflegen: Kopfhörer auf, scratchen, an den Reglern drehen, beim Bass gehen die Hände hoch. */
  function* dj() {
    R.desk.on = true; // schon auf dem Weg zum Pult: der Fernseher zeigt den Pegel
    yield* go(me.x < DESK.x ? [-1.0, -0.78] : [1.42, -0.72], { near: 0.12 }); yield* go([DESK.x, DESK.z - 0.5], { near: 0.03 }); yield* face(0); const D = R.desk, Y = DESK.top + 0.13;
    const BASE = { ...S, leg: [0.246], hip: [0, 0.585, 0], torso: [0.17, 0, 0], head: [0.12, 0, 0], fl: [0.13, 0.075, 0], fr: [-0.13, 0.075, 0], hl: [0.36, Y, 0.35], hr: [-0.36, Y, 0.35], hlr: [-1.35, 0, 0.2], hrr: [-1.35, 0, -0.2], pl: [1, 0.1, -0.5], pr: [-1, 0.1, -0.5] };
    const EARS = { ...S, head: [0.02, 0, 0], hl: [0.33, 1.32, 0.02], hr: [-0.33, 1.32, 0.02], hlr: [PI, 0, 0.5], hrr: [PI, 0, -0.5], pl: [1, -0.1, 0.2], pr: [-1, -0.1, 0.2] };
    // Im Takt wippen, zwei Schläge pro Sekunde
    const nod = (p, t, k = 1) => { const b = Math.abs(Math.sin(t * PI * 2)) * k, w = Math.sin(t * PI * 2) * k; return { ...p, hip: [p.hip[0] + w * 0.02, p.hip[1] - b * 0.025, 0], torso: [p.torso[0] + b * 0.04, p.torso[1], p.torso[2] + w * 0.03], head: [p.head[0] + b * 0.14, p.head[1], p.head[2] + w * 0.05] }; };
    let T = 0; phonesOn = 1; cue('grab', 0.4); yield* hold(EARS, 0.6, 0.22); D.live = 0.7;
    const mix2 = function* (len) { cut(0.25); const s = Math.random() < 0.5 ? 1 : -1; for (let t = 0; t < len; ) { const dt = yield; t += dt; T += dt; const k = Math.floor(t / 0.8) % 2, tw = Math.sin(t * 9) * 0.02, x = [0.1, 0.03][k]; show(nod({ ...BASE, torso: [0.2, -s * 0.12, 0], [s > 0 ? 'hr' : 'hl']: [-s * x + tw, Y + 0.02, 0.36 + [0.06, -0.02][k]], [s > 0 ? 'hl' : 'hr']: [s * 0.36, Y, 0.35] }, T)); } };
    const scratch = function* (s) { // s: 0 linker Teller aus Sicht der Kamera, das ist die rechte Hand
      cut(0.18); D.held[s] = 1; const J = D.jogs[s], a0 = J.rotation.y; let n = 0, was = 0; const e = s ? 1 : -1, HAND = s ? 'hl' : 'hr', FREE = s ? 'hr' : 'hl';
      for (let t = 0; t < 1.7; ) { const dt = yield; t += dt; T += dt; const live = ease(t, 0.15, 0.3) * ease(1.7 - t, 0, 0.15), a = Math.sin(t * 13) * 0.85 * live; J.rotation.y = a0 + a; if (t > 0.2 && t < 1.45 && Math.floor(t * 13 / PI) !== was) { was = Math.floor(t * 13 / PI); if (n++ % 2 === 0) cue('scratch', 0.8); }
        show(nod({ ...BASE, torso: [0.2, e * 0.16, 0], head: [0.16, e * 0.2, 0], [HAND]: [e * (0.42 + Math.sin(a) * -0.06 * e), Y, 0.36 - Math.cos(a) * 0.02 + 0.02], [FREE]: [-e * 0.04 + Math.sin(t * 26) * 0.012, Y + 0.02, 0.28] }, T, 0.8)); }
      D.held[s] = 0;
    };
    yield* mix2(1.6); yield* scratch(0); yield* scratch(1); if (Math.random() < 0.5) yield* scratch(0); yield* mix2(1.2); D.live = 1; R.bass();
    cut(0.2); for (let t = 0; t < 4.6; ) { const dt = yield; t += dt; T += dt; const up = ease(t, 0.9, 1.15) * ease(4.4 - t, 0, 0.3), p = blendPose({ ...BASE, hr: [-0.05, Y + 0.02, 0.36] }, { ...BASE, torso: [-0.03, 0, 0], head: [-0.12, 0, 0], hr: [-0.3, 1.36 + Math.sin(T * PI * 4) * 0.045, 0.1], hrr: [PI, 0, -0.3], pr: [-1, -0.2, 0] }, up); show(nod(p, T, 1.25)); }
    yield* mix2(1); if (Math.random() < 0.5) yield* scratch(1); D.live = 0; phonesOn = 0; yield* hold(EARS, 0.55, 0.22); D.on = false; yield* go(Math.random() < 0.5 ? [-1.0, -0.78] : [1.42, -0.72], { near: 0.12 });
  }
  /** Anlage aufdrehen und mitwippen. */
  function* groove() {
    yield* go([1.62, -1.2]); yield* face(2.7); yield* hold({ ...S, torso: [0.12, 0, 0], hr: [-0.05, 0.95, 0.42], hrr: [-1.5, 0, 0] }, 0.45); R.bass(); yield* go([1.05, -0.75], { v: 1.4 }); yield* face(0.2);
    yield* hold((t) => { const b = Math.abs(Math.sin(t * PI * 2)), w = Math.sin(t * PI * 2); return { ...S, leg: [0.246], hip: [w * 0.035, 0.585 - b * 0.055, 0], torso: [0.06 + b * 0.1, w * 0.18, w * 0.05], head: [0.08 - b * 0.2, 0, w * 0.1], hl: [0.3, 0.8 + w * 0.09, 0.2], hr: [-0.3, 0.8 - w * 0.09, 0.2], hlr: [-1.5, 0, 0.3], hrr: [-1.5, 0, -0.3], pl: [1, -0.4, -0.3], pr: [-1, -0.4, -0.3], fl: [0.14, 0.075, 0.03], fr: [-0.14, 0.075, 0.03], kl: [0.3, 0, 1], kr: [-0.3, 0, 1] }; }, 3.6);
  }

  /* ---------- Fotostudio ---------- */
  let bx = 0, bz = LANE, spinW = 0, turn = 0; // turn: Drehung von Brett und Figur beim Boardslide
  /** Auf dem Brett von x bis to rollen: anschieben, Ollie bei jump, ausrollen. rail: 'grind' längs oder 'slide' quer über die Stange. */
  function* ride(to, jump, rail) {
    const dir = Math.sign(to - me.x), x0 = me.x, D = Math.abs(to - x0); let v = 0, push = 0, air = -1, roll = 0, ph = rail ? 0 : 4, u = 0, ring = 0; cut(0.25); const on = RAILING.x - dir * RAILING.half, end = RAILING.x + dir * RAILING.half, TOP = RAILING.y + (rail === 'slide' ? 0.042 : DECK - 0.03);
    while (Math.abs(me.x - x0) < D - 0.02) {
      const dt = yield, left = D - Math.abs(me.x - x0), ahead = (on - me.x) * dir, pushing = push < 2 && left > 1.3 && air < 0 && (ph === 4 || (ph === 0 && ahead > 1.05)); if (pushing) push += dt / 0.72;
      const top = Math.min(2.5, Math.sqrt(left * 3.4) + 0.12); v += ((pushing || v > top ? top : v) - v) * Math.min(1, dt * (v > top ? 9 : 2.6)); if (v < 0.6) v = 0.6; me.x += dir * v * dt; spinW -= (dir * v * dt) / 0.03;
      if (ph === 0 && ahead < v * 0.4 - 0.08) { ph = 1; u = 0; cue('stomp', 0.8); }
      if (air < 0 && jump !== undefined && (me.x - jump) * dir > 0 && Math.abs(jump - x0) < D) { air = 0; jump = undefined; cue('stomp', 0.8); }
      const lean = Math.sin(me.x * 2.1) * 0.05, arms = Math.sin(me.x * 1.7) * 0.05, P = { ...S, leg: [0.246], hip: [dir * 0.02, 0.535, -0.02], torso: [0.14, dir * 0.45, lean], head: [-0.1, dir * 0.75, 0], fl: [0.2, 0.075, 0.0], fr: [-0.2, 0.075, 0.0], flr: [0, 0.35, 0], frr: [0, -0.35, 0], kl: [0.7, 0, 1], kr: [-0.7, 0, 1], hl: [0.43, 0.82 + arms, 0.12], hr: [-0.43, 0.82 - arms, 0.12], hlr: [0, 0, 0.9], hrr: [0, 0, -0.9], pl: [0.4, -1, -0.4], pr: [-0.4, -1, -0.4] };
      if (pushing) { // hinterer Fuß stößt sich vor dem Brett vom Boden ab
        const u = push % 1, b = -dir, down = ease(u, 0, 0.24) * (1 - ease(u, 0.72, 0.98)), sweep = mix(dir * 0.1, -dir * 0.42, ease(u, 0.2, 0.72)), f = [mix(b * 0.2, sweep, down), mix(0.075, 0.075 - DECK + 0.03 * ease(u, 0.62, 0.72), down) + Math.sin(clamp(u / 0.24) * PI) * 0.05, 0.2 * down]; P[b > 0 ? 'fl' : 'fr'] = f; P[b > 0 ? 'flr' : 'frr'] = [0, dir * 1.2 * down, 0]; P.hip = [dir * 0.05, 0.525, 0.05 * down]; P.torso = [0.22, dir * (0.45 + 0.35 * down), 0]; if (u > 0.22 && u - dt / 0.72 <= 0.22) cue('step', 0.5);
      }
      me.y = DECK; me.tilt = 0;
      if (air >= 0) { const was = air; air += dt; const up = clamp((air - 0.2) / 0.5), y = 4 * up * (1 - up) * 0.4, sq = Math.sin(clamp(air / 0.2) * PI) * 0.12 + Math.sin(clamp((air - 0.68) / 0.3) * PI) * 0.13; me.y += y; me.tilt = dir * (ease(air, 0.17, 0.28) - ease(air, 0.3, 0.48)) * 0.55; P.hip = [0, 0.535 - sq - y * 0.12, -0.02]; P.leg = [0.246]; P[dir > 0 ? 'fl' : 'fr'][1] += Math.abs(me.tilt) * 0.22; P[dir > 0 ? 'fr' : 'fl'][1] -= Math.abs(me.tilt) * 0.1; P.hl = [0.43, 0.82 + y * 0.6, 0.12]; P.hr = [-0.43, 0.82 + y * 0.6, 0.12]; P.torso = [0.14 + sq * 1.4, dir * 0.45, 0]; if (was < 0.7 && air >= 0.7) cue('land2'); if (air > 1) air = -1; }
      if (ph > 0 && ph < 4) { // Sprung auf die Stange, Rutschen, Absprung
        u += dt; v = Math.max(1.35, v); const k = ph === 1 ? u / 0.42 : ph === 3 ? u / 0.36 : 0, hop = 4 * clamp(k) * (1 - clamp(k)), s = rail === 'slide' ? (ph === 1 ? ease(k, 0.3, 0.95) : ph === 2 ? 1 : 1 - ease(k, 0.1, 0.8)) : 0, bal = ph === 2 ? 1 : ph === 1 ? ease(k, 0.6, 1) : 1 - ease(k, 0, 0.5);
        me.y = DECK + (ph === 1 ? (TOP - DECK) * ease(k, 0.2, 0.85) + hop * 0.2 : ph === 2 ? TOP - DECK : (TOP - DECK) * (1 - ease(k, 0.25, 1)) + hop * 0.09); turn = dir * s * PI / 2;
        me.tilt = ph === 1 ? dir * (ease(k, 0.12, 0.34) - ease(k, 0.45, 0.85)) * 0.45 * (1 - s) : 0; const sq = ph === 1 ? Math.sin(clamp(k / 0.3) * PI) * 0.1 : 0, w = Math.sin(me.x * 9) * bal;
        P.hip = [w * 0.02, 0.535 - sq - bal * 0.055, -0.02]; P.torso = [0.16 + bal * 0.1, dir * 0.45 * (1 - s), w * 0.09]; P.head = [-0.12, dir * 0.75 * (1 - s), -w * 0.08]; P.hl = [0.45, 0.9 + bal * 0.12 - w * 0.09, 0.1]; P.hr = [-0.45, 0.9 + bal * 0.12 + w * 0.09, 0.1];
        if (ph === 1 && k >= 1) { ph = 2; cue('land2', 0.8); } else if (ph === 2) { ring -= dt; if (ring < 0) { ring = 0.085; cue('grind', 0.8); } sparks.emit(me.x + (s ? 0 : (Math.random() < 0.5 ? -1 : 1) * 0.215), RAILING.y, me.z + 0.03, dir); if ((end - me.x) * dir < 0.06) { ph = 3; u = 0; cue('whoosh', 0.2); } } else if (ph === 3 && k >= 1) { ph = 4; push = 2; turn = 0; cue('stomp', 0.9); }
        roll = 0.1;
      }
      me.yaw = turn; roll -= dt; if (roll < 0 && air < 0) { roll = 0.17; cue('roll', Math.min(1, v / 2.5)); } bx = me.x; bz = me.z; show(P);
    }
  }
  function* mount() { yield* go([bx, bz - 0.27]); yield* face(0); cut(0.2); cue('grab', 0.5); for (let t = 0; t < 0.35; ) { t += yield; const k = ease(t, 0, 0.35); me.z = mix(bz - 0.27, bz, k); me.y = DECK * k + Math.sin(k * PI) * 0.06; show(S); } me.x = bx; }
  function* off() { cut(0.2); const z = me.z; for (let t = 0; t < 0.35; ) { t += yield; const k = ease(t, 0, 0.35); me.z = mix(z, z - 0.3, k); me.y = DECK * (1 - k) + Math.sin(k * PI) * 0.05; show(S); } me.y = 0; cue('step', 0.6); }
  /** Anlauf holen, von außerhalb des Bildes über die Stange, auf dem Rückweg noch ein Trick, dann vorne parken. */
  function* skate() { const p = ROOM.studio.hello[0], t = Math.random() < 0.5 ? ['grind', 'slide'] : ['slide', 'grind']; yield* mount(); yield* ride(-4.6); yield* ride(5, undefined, t[0]); yield* ride(p, undefined, t[1]); yield* off(); }
  /** Shirts am Ständer durchsehen. */
  function* browse() {
    let i = Math.random() < 0.5 ? 0 : 3; for (let n = 0; n < 2; n++, i++) { const x = -1.2 + i * 0.48; yield* go([x + 0.12, -0.86]); yield* face(PI - 0.1); let done = false; yield* hold((t) => { if (!done && t > 0.4) { done = true; R.push(i, 1.1); cue('paper'); } return { ...LOOKUP, hr: [-0.12 + Math.sin(ease(t, 0.35, 0.8) * PI) * 0.12, 1.2, 0.37], head: [-0.16, 0, 0.05 + Math.sin(t * 1.6) * 0.1] }; }, 1.7); }
    yield* hold(CHILL, 0.7);
  }
  function* mirror() { yield* go([2.13, -0.78]); yield* face(2.72); yield* pause(0.7); for (const p of [FLEX, POSES.proud, { ...POSES.cross }].slice(Math.random() < 0.5 ? 0 : 1)) yield* hold((t) => ({ ...p, torso: [p.torso[0], Math.sin(t * 2) * 0.12, p.torso[2]] }), 1.5, 0.35); }
  function* photo() { yield* go([2.27, 0.86]); yield* face(-2.69); for (let n = 0; n < 2; n++) { let done = false; yield* hold((t) => { if (!done && t > 0.8) { done = true; R.flash(); cue('shutter'); } return { ...SHOOT, hip: [Math.sin(t * 2) * 0.02, 0.55, 0] }; }, 1.5, 0.3); } yield* hold(CHILL, 0.4); }

  const ACTS = { lounge: { dj, dribble, darts, play, groove, juggle, wave }, studio: { skate, browse, mirror, photo, wave } }, FIRST = { lounge: ['dj', 'juggle', 'darts', 'play'], studio: ['browse', 'skate', 'mirror'] };
  function* live() {
    const r = ROOM[side]; [me.x, me.z] = r.from; me.yaw = me.x < 0 ? PI / 2 : -PI / 2; me.y = me.d = 0;
    if (side === 'studio') { bx = me.x; bz = me.z; me.yaw = 0; me.y = DECK; board.g.visible = true; yield* ride(r.hello[0], undefined, 'grind'); yield* off(); } else yield* go(r.hello, { v: 2.3, near: 0.12 });
    yield* wave(); bag = [...FIRST[side]];
    for (;;) { if (!bag.length) { bag = Object.keys(ACTS[side]).sort(() => Math.random() - 0.5); if (bag[0] === last) bag.push(bag.shift()); } last = bag.shift(); st.doing = last; yield* ACTS[side][last](); yield* pause(rand(0.5, 1.6)); }
  }

  /* ---------- Öffentlich ---------- */
  let dtLast = 0;
  /** Trifft der Strahl die Figur? */
  st.at = (ray) => st.here && !!ray.intersectBox(body, tmp);
  st.greet = () => { hi = 1.9; };
  /** Zum Prüfen: eine bestimmte Beschäftigung sofort beginnen. */
  st.force = (n) => { bag = [n]; me.y = me.tilt = turn = 0; R.ball?.park(); if (R.desk) { R.desk.on = false; R.desk.live = 0; } script = (function* () { yield* ACTS[side][n](); yield* live2(); })(); };
  function* live2() { for (;;) yield* pause(1); }
  const leave = () => { if (R?.ball) R.ball.park(); if (R) R.onGoal = null; if (R?.desk) { R.desk.on = false; R.desk.live = 0; R.desk.held = [0, 0]; } phonesOn = phonesK = 0; phones.visible = false; script = null; st.here = group.visible = pad.visible = board.g.visible = false; me.y = me.tilt = turn = 0; hi = 0; };
  /** on: Name des Raums, in dem die Kamera ganz angekommen ist, sonst null. room: der Raum selbst, night: Abend (0..1). */
  st.update = (t, dt, on, room, camera, night, seen) => {
    dtLast = dt; if (side && (!seen || seen !== side)) { leave(); side = null; } if (on && !side) { side = on; R = room; wait = 1.9; last = ''; bag = []; } if (!side) return;
    const ox = X[side]; group.position.x = ox; cam = { x: camera.position.x - ox, z: camera.position.z };
    if (!script) { if ((wait -= dt) > 0) return; script = live(); script.next(); shown = target = S; st.here = group.visible = true; }
    script.next(dt); m = Math.min(1, m + dt / blend); shown = m < 1 ? blendPose(from, target, ease(m)) : target; let p = shown;
    hi = Math.max(0, hi - dt); if (hi > 0) { const k = ease(hi, 0, 0.3) * ease(1.9 - hi, 0, 0.25), turn = Math.max(-1.7, Math.min(1.7, near(Math.atan2(cam.x - me.x, cam.z - me.z), me.yaw) - me.yaw)), a = turn * 0.65, c = Math.cos(a), s = Math.sin(a), H = [-0.42 + Math.sin(hi * 11) * 0.05, 1.22, 0.12], hand = [H[0] * c + H[2] * s, H[1], -H[0] * s + H[2] * c], pole = [-c - 0.1 * s, -0.5, s - 0.1 * c]; p = { ...p, hr: p.hr.map((v, i) => mix(v, hand[i], k)), hrr: p.hrr.map((v, i) => mix(v, [0, a, 2.95][i], k)), pr: p.pr.map((v, i) => mix(v, pole[i], k)), torso: [p.torso[0], mix(p.torso[1], a * 0.8, k), p.torso[2]], head: [mix(p.head[0], -0.1, k), mix(p.head[1], turn - a * 0.8, k), p.head[2]] }; }
    phonesK += ((phonesOn ? 1 : 0) - phonesK) * Math.min(1, dt * 11); phones.visible = phonesK > 0.03; phones.scale.setScalar(Math.max(0.01, phonesK)); phones.position.y = 0.2 + (1 - phonesK) * 0.2;
    fig.pose = p; fig.root.position.set(me.x, me.y, me.z); fig.root.rotation.y = me.yaw; fig.tick(t, dt);
    if (pad.visible) { pad.position.set((p.hl[0] + p.hr[0]) / 2, (p.hl[1] + p.hr[1]) / 2 - 0.02, (p.hl[2] + p.hr[2]) / 2 + 0.085); pad.rotation.x = -0.5; }
    const riding = me.y >= DECK - 1e-3 && board.g.visible && Math.abs(me.x - bx) < 0.02 && Math.abs(me.z - bz) < 0.02; board.g.position.set(bx, (riding ? me.y : DECK) - 0.03, bz); board.g.rotation.set(0, turn, riding ? me.tilt : 0); sparks.update(dt); for (const w of board.wheels) w.rotation.z = spinW;
    const sit = Math.max(0, p.hip[1] - 0.62) * 12, up = me.y; blob.position.set(me.x, 0.034, me.z); blob.material.uniforms.o.value = 0.62 * (1 - clamp(sit)) * (1 - Math.min(0.7, up * 1.4)); under.visible = board.g.visible; under.position.set(bx, 0.036, bz); under.material.uniforms.o.value = 0.75 * (1 - Math.min(0.8, (riding ? up - DECK : 0) * 2));
    body.min.set(ox + me.x - 0.3, up, me.z - 0.28); body.max.set(ox + me.x + 0.3, up + (p.hip[1] < 0.3 ? 0.7 : 1.5), me.z + 0.28);
    // Licht des Raums: bei Tag wie im Zimmer, am Abend von der Lampe und vom Fernseher
    hemi.intensity = mix(2.3, 1.15, night); hemi.color.copy(day.hemi).lerp(day.dusk, night); key.intensity = mix(1.9, 0.35, night); rim.intensity = mix(0.7, 0.8, night); rim.color.setRGB(1, 1 - night * 0.62, 1 - night * 0.66); lamp.intensity = night * 5.5;
    if (R?.club?.k) { const w = R.club.U.uW.value, f = R.club.U.uFlash.value; hemi.intensity = mix(hemi.intensity, 0.55 + f * 1.9, w); hemi.color.lerp(day.club, w * (1 - f)); key.intensity = mix(key.intensity, 0.12 + f * 1.8, w); rim.intensity = mix(rim.intensity, 3.2, w); rim.color.lerp(day.red, w * (1 - f)); lamp.intensity *= 1 - w; }
    key.position.set(ox - 3, 4, 4); key.target.position.set(ox, 0, 0); rim.position.set(ox + (night ? 0.62 : 3), night ? 1.6 : 3, -3); rim.target.position.set(ox, 0.8, 0); lamp.position.set(ox - 1.75, 1.6, -0.66);
  };
  return st;
}

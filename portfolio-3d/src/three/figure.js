// Die Figur: komplett in Code modelliert. Arme und Beine sind Schläuche,
// die sich bei jeder Pose neu biegen – dadurch gibt es keine sichtbaren Gelenke.
import * as THREE from 'three';
import { CLOSET, START } from '../outfits.js';
import { loadTexture } from './stage.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- Texturen ---------- */
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

export const camo = () => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(77);
  g.fillStyle = '#cfc7bf'; g.fillRect(0, 0, w, h);
  const layer = (color, n, size) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, k = size * (0.6 + r() * 0.7), rot = r() * 6.28, sq = 0.5 + r() * 0.35;
      const a = r() * 6, b = r() * 6;
      // kachelbar: jede Form neunmal versetzt zeichnen
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        g.beginPath();
        for (let j = 0; j <= 40; j++) {
          const t = (j / 40) * Math.PI * 2;
          const q = k * (1 + 0.28 * Math.sin(2 * t + a) + 0.2 * Math.sin(3 * t + b));
          const px = Math.cos(t) * q, py = Math.sin(t) * q * sq;
          g.lineTo(x + ox + px * Math.cos(rot) - py * Math.sin(rot), y + oy + px * Math.sin(rot) + py * Math.cos(rot));
        }
        g.fill();
      }
    }
  };
  layer('#8d8581', 11, 62); layer('#e5322d', 7, 46); layer('#232124', 9, 44); layer('#f1ece6', 5, 26);
});

const cache = {};
const pantsTex = (l) => (cache[l.id] ??= l.camo ? camo() : canvasTexture(256, 8, (g, w, h) => {
  g.fillStyle = l.cloth; g.fillRect(0, 0, w, h); if (!l.line) return; g.fillStyle = l.line;
  // u = 0 zeigt nach außen, die drei Streifen liegen deshalb um den Rand herum
  for (const x of [-19, -4, 11]) { g.fillRect(x, 0, 8, h); g.fillRect(x + w, 0, 8, h); }
}));

/* ---------- Schlauch mit weichem Knick ---------- */
const N = 30, M = 20;
class Limb {
  constructor(radius, mat, uv = [1, 1], soft = 0.62) {
    this.soft = soft;
    this.radius = radius;
    const count = (N + 1) * (M + 1), geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(count * 3); this.nor = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2), idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const k = i * (M + 1) + j;
      uvs[k * 2] = (j / M) * uv[0]; uvs[k * 2 + 1] = (i / N) * uv[1];
      if (i < N && j < M) idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
  }
  set(a, e, b, side) {
    const la = a.distanceTo(e), lb = e.distanceTo(b), d = Math.min(la, lb) * this.soft;
    const p1 = e.clone().lerp(a, d / la), p2 = e.clone().lerp(b, d / lb);
    const P = V(), T = V(), B = V(), Nn = V(), u1 = V(), u2 = V();
    u1.subVectors(e, a).normalize(); u2.subVectors(b, e).normalize();
    B.crossVectors(u1, u2);
    if (B.lengthSq() < 1e-5) B.copy(side); else B.normalize();
    if (B.dot(side) < 0) B.negate();
    const L = la + lb, s1 = (la - d) / L, s2 = (la + d) / L;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      if (t <= s1) { P.copy(a).lerp(p1, t / s1); T.copy(u1); }
      else if (t >= s2) { P.copy(p2).lerp(b, (t - s2) / (1 - s2)); T.copy(u2); }
      else {
        const q = (t - s1) / (s2 - s1), w = 1 - q;
        P.set(0, 0, 0).addScaledVector(p1, w * w).addScaledVector(e, 2 * w * q).addScaledVector(p2, q * q);
        T.copy(u1).multiplyScalar(w).addScaledVector(u2, q).normalize();
      }
      Nn.crossVectors(T, B).normalize();
      const b2 = V().crossVectors(Nn, T), r = this.radius(t);
      for (let j = 0; j <= M; j++) {
        const an = (j / M) * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), k = (i * (M + 1) + j) * 3;
        const nx = b2.x * c + Nn.x * s, ny = b2.y * c + Nn.y * s, nz = b2.z * c + Nn.z * s;
        this.nor[k] = nx; this.nor[k + 1] = ny; this.nor[k + 2] = nz;
        this.pos[k] = P.x + nx * r; this.pos[k + 1] = P.y + ny * r; this.pos[k + 2] = P.z + nz * r;
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}

/** Ellenbogen/Knie aus Anfang, Ziel und Wunschrichtung berechnen. */
function joint(a, b, la, lb, pole) {
  const d = V().subVectors(b, a);
  let D = d.length();
  if (D > (la + lb) * 0.999) { b.copy(a).addScaledVector(d, ((la + lb) * 0.999) / D); d.subVectors(b, a); D = d.length(); }
  d.normalize();
  const x = (la * la - lb * lb + D * D) / (2 * D), h = Math.sqrt(Math.max(0, la * la - x * x));
  const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return a.clone().addScaledVector(d, x).addScaledVector(p, h);
}

/* ---------- Posen ---------- */
// Alle Angaben im Figurraum: y nach oben, z nach vorne. Links = +x.
const base = {
  hip: [0, 0.6, 0], torso: [0, 0, 0], head: [0, 0, 0],
  hl: [0.3, 0.5, 0.05], hr: [-0.3, 0.5, 0.05], hlr: [0, 0, 0.08], hrr: [0, 0, -0.08],
  pl: [0.5, 0, -0.8], pr: [-0.5, 0, -0.8],
  fl: [0.115, 0.075, 0], fr: [-0.115, 0.075, 0], flr: [0, 0.16, 0], frr: [0, -0.16, 0],
  kl: [0.15, 0, 1], kr: [-0.15, 0, 1], leg: [0.236],
};
const SIT = { ...base, leg: [0.325], hip: [0, 0.6, 0.04], torso: [0.1, 0, 0], head: [0.06, 0, 0],
    hl: [0.15, 0.86, 0.5], hr: [-0.15, 0.86, 0.5], hlr: [-1.35, 0.15, 0], hrr: [-1.35, -0.15, 0],
    pl: [1, -0.7, -0.3], pr: [-1, -0.7, -0.3],
    fl: [0.13, 0.1, 0.27], fr: [-0.13, 0.1, 0.33], flr: [0, 0.1, 0], frr: [0, -0.1, 0], kl: [0.2, 0.6, 1], kr: [-0.2, 0.6, 1] };
export const POSES = {
  stand: base,
  sit: SIT,
  cross: { ...base, torso: [-0.04, 0, 0], head: [0.02, 0, 0.06],
    hl: [-0.12, 0.86, 0.225], hr: [0.13, 0.9, 0.2], hlr: [0, 0.2, 1.62], hrr: [0, -0.2, -1.5],
    pl: [0.9, -0.75, 0.25], pr: [-0.9, -0.75, 0.25],
    fl: [0.13, 0.075, 0.02], fr: [-0.13, 0.075, -0.02], flr: [0, 0.3, 0], frr: [0, -0.3, 0] },
  // Drehen, aufstehen, zwei Schritte
  rest: { ...SIT, torso: [0.02, 0, 0], head: [-0.02, -0.25, 0], hl: [0.21, 0.72, 0.3], hr: [-0.21, 0.72, 0.3], hlr: [-0.9, 0, 0.1], hrr: [-0.9, 0, -0.1], pl: [0.9, -0.2, -0.7], pr: [-0.9, -0.2, -0.7] },
  rise: { ...base, leg: [0.275], hip: [0, 0.63, 0.06], torso: [0.42, 0, 0], head: [-0.3, -0.15, 0], hl: [0.34, 0.66, -0.2], hr: [-0.34, 0.66, -0.2], pl: [0.6, 0.2, -1], pr: [-0.6, 0.2, -1],
    fl: [0.13, 0.08, 0.16], fr: [-0.13, 0.08, 0.2], kl: [0.2, 0.3, 1], kr: [-0.2, 0.3, 1] },
  stepL: { ...base, leg: [0.262], hip: [0, 0.64, 0.02], torso: [0.1, 0.16, -0.03], head: [-0.05, -0.1, 0], hl: [0.27, 0.55, -0.2], hr: [-0.27, 0.6, 0.26], hrr: [-0.5, 0, 0], hlr: [0.4, 0, 0],
    fl: [0.105, 0.2, 0.2], fr: [-0.11, 0.09, -0.08], flr: [-0.25, 0.1, 0], frr: [0.3, -0.1, 0] },
  stepR: { ...base, leg: [0.255], hip: [0, 0.63, 0.02], torso: [0.06, -0.14, 0.03], head: [-0.02, 0.08, 0], hl: [0.27, 0.6, 0.24], hr: [-0.27, 0.55, -0.18], hlr: [-0.5, 0, 0], hrr: [0.4, 0, 0],
    fr: [-0.105, 0.17, 0.15], fl: [0.11, 0.09, -0.04], frr: [-0.2, -0.1, 0], flr: [0.2, 0.1, 0] },
  proud: { ...base, torso: [-0.06, 0, 0], head: [-0.05, 0, 0.05], hl: [0.2, 0.62, 0.09], hr: [-0.2, 0.62, 0.09], hlr: [0, 0.5, -1.1], hrr: [0, -0.5, 1.1], pl: [1, 0, -0.4], pr: [-1, 0, -0.4] },
  wave: { ...base, torso: [0, 0, 0.05], head: [0, 0, -0.1],
    hr: [-0.42, 1.22, 0.12], hrr: [0, 0, 2.95], pr: [-1, -0.5, -0.1], hl: [0.28, 0.52, 0.04] },
};
export const blendPose = (a, b, t) => {
  const o = {};
  for (const k in a) o[k] = a[k].map((v, i) => mix(v, b[k][i], t));
  return o;
};

/* ---------- Outfits ---------- */
// Auswahl steht in outfits.js: top, head, legs, feet
// Die Sonnenbrille wird nicht gemerkt: jeder Besuch beginnt ohne, erst der No-Look-Wurf setzt sie auf
const look = { ...START }; try { const v = JSON.parse(localStorage.getItem('look') || '{}'); for (const k in CLOSET) if (k !== 'eyes' && CLOSET[k].some((q) => q.id === v[k])) look[k] = v[k]; } catch {}
const everyone = new Set();
export const wearing = () => look;
/** Zieht alle Figuren der Seite um und merkt sich die Wahl, zum Beispiel wear({ head: 'cap' }). */
export function wear(part) { Object.assign(look, part); try { localStorage.setItem('look', JSON.stringify({ ...look, eyes: undefined })); } catch {} return Promise.all([...everyone].map((f) => f.dress(look))); }
const item = (slot, id) => CLOSET[slot].find((q) => q.id === id) || CLOSET[slot][0];

/* ---------- Aufbau ---------- */
export class Figure {
  constructor() {
    this.root = new THREE.Group();
    const S = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
    const skin = S('#e8b393', 0.62), camoTex = camo(), hoodie = S('#ffffff', 0.92, { map: camoTex, side: THREE.DoubleSide }),
      vest = S('#232225', 0.5), rib = S('#2b292c', 0.95), pants = (this.pants = S('#ffffff', 0.88, { map: pantsTex(CLOSET.legs[0]) })),
      hair = S('#2a1c17', 0.55), black = S('#161416', 0.22), white = S('#f4f0eb', 0.6), red = S('#e5322d', 0.6), pale = S('#ffffff', 0.3);
    this.materials = [skin, hoodie, vest, rib, pants, hair, black, white, red, pale];
    const shoe = (this.shoe = { up: S('#e5322d', 0.6), toe: S('#f4f0eb', 0.6), sole: S('#f4f0eb', 0.6), lace: S('#f4f0eb', 0.6) }), hatM = (this.hatM = S('#232225', 0.95, { side: THREE.DoubleSide }));
    this.hood = []; this.hair = []; this.tufts = []; this.hats = { beanie: [], cap: [] }; this.laces = []; this.strap = [];
    const mesh = (geo, mat, parent, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); parent.add(m); return m;
    };
    const ball = new THREE.SphereGeometry(1, 40, 28), warm = (this.warm = []), light = (this.light = []); // Teile von Hoodie und Weste, Teile zum Shirt
    const W = (...a) => { const m = mesh(...a); warm.push(m); return m; }, L = (...a) => { const m = mesh(...a); light.push(m); return m; };

    /* Oberkörper */
    const torso = (this.torso = new THREE.Group()); this.root.add(torso);
    const puff = [];
    const H = 0.44, base0 = (t) => (t < 0.72 ? mix(0.186, 0.198, t / 0.72) : mix(0.198, 0.105, ((t - 0.72) / 0.28) ** 1.7));
    for (let i = 0; i <= 88; i++) { const t = i / 88; puff.push(new THREE.Vector2(base0(t) + 0.02 * Math.abs(Math.sin(t * Math.PI * 4)) ** 0.55 - 0.008, t * H)); }
    puff.unshift(new THREE.Vector2(0.15, 0.004));
    W(new THREE.LatheGeometry(puff, 56), vest, torso, [0, 0.03, 0], [1, 1, 0.8]);
    // Hoodie schaut unten heraus
    const hem = [[0.16, -0.045], [0.186, -0.04], [0.194, -0.015], [0.19, 0.02], [0.18, 0.06]].map((p) => new THREE.Vector2(...p));
    const hemM = W(new THREE.LatheGeometry(hem, 48), rib, torso, [0, 0.0, 0], [1, 1, 0.8]);
    hemM.material = rib;
    mesh(ball, pants, torso, [0, -0.035, 0], [0.172, 0.1, 0.142]).userData.inner = true;
    // Reißverschluss folgt der Wölbung
    const zip = [];
    for (let i = 4; i <= 80; i += 2) { const t = i / 88; zip.push(V(0, 0.03 + t * H, (base0(t) + 0.02 * Math.abs(Math.sin(t * Math.PI * 4)) ** 0.55 - 0.006) * 0.8)); }
    W(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zip), 70, 0.0055, 6), red, torso);
    W(new THREE.CapsuleGeometry(0.007, 0.022, 4, 8), white, torso, [0, 0.4, 0.143]);
    W(new THREE.BoxGeometry(0.05, 0.026, 0.006), red, torso, [0.09, 0.335, 0.151], [1, 1, 1], [-0.06, 0.42, 0]);

    /* Kragen der Kapuze */
    const collar = new THREE.TorusGeometry(0.108, 0.052, 18, 44);
    { const uv = collar.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 0.8); }
    W(collar, hoodie, torso, [0, 0.462, 0.0], [1.12, 1.0, 0.85], [Math.PI / 2 + 0.16, 0, 0]);
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 20), skin, torso, [0, 0.5, 0.01]).userData.inner = true;

    /* Kopf */
    const head = (this.head = new THREE.Group()); head.position.set(0, 0.54, 0.012); torso.add(head);
    const hd = new THREE.Group(); hd.position.y = 0.2; head.add(hd);
    mesh(ball, skin, hd, [0, 0, 0.018], [0.236, 0.226, 0.222]);
    // Kapuze: Kugelschale mit Öffnung nach vorne, hinten oben leicht spitz
    const hood = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, 0.86, Math.PI - 0.86);
    hood.rotateX(Math.PI / 2);
    const hp = hood.attributes.position, v = V();
    const shape = (v) => {
      const back = Math.max(0, -v.z), up = Math.max(0, v.y);
      v.x *= 0.284; v.y = v.y * 0.282 + 0.004; v.z = v.z * 0.262 + 0.0;
      v.z -= back * up * 0.075; v.y += up * up * 0.018 - back * up * 0.012;
      if (v.y < -0.1) { const q = Math.min(1, (-0.1 - v.y) / 0.18); v.x *= 1 - q * 0.22; v.z *= 1 - q * 0.12; }
      return v;
    };
    for (let i = 0; i < hp.count; i++) { shape(v.fromBufferAttribute(hp, i)); hp.setXYZ(i, v.x, v.y, v.z); }
    hood.computeVertexNormals();
    { // Naht glätten
      const n = hood.attributes.normal; for (let r = 0; r <= 40; r++) { const a = r * 65, b = a + 64; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
      const uv = hood.attributes.uv; // vom Hinterkopf aus abwickeln, damit das Muster nirgends zusammenläuft
      for (let i = 0; i < uv.count; i++) { const az = uv.getX(i) * Math.PI * 2, r = uv.getY(i) * (Math.PI - 0.86) * 0.42; uv.setXY(i, 0.3 + Math.cos(az) * r, 0.62 + Math.sin(az) * r); }
    }
    this.hood.push(mesh(hood, hoodie, hd));
    // Bündchen um die Öffnung
    const rim = [];
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; rim.push(shape(V(Math.sin(0.86) * Math.cos(a), Math.sin(0.86) * Math.sin(a), Math.cos(0.86)))); }
    const rimC = new THREE.CatmullRomCurve3(rim, true);
    this.hood.push(mesh(new THREE.TubeGeometry(rimC, 96, 0.021, 14, true), rib, hd));

    /* Gesicht */
    const face = (x, y) => { const X = x / 0.236, Y = y / 0.226; return 0.018 + 0.222 * Math.sqrt(Math.max(0, 1 - X * X - Y * Y)); };
    this.eyes = [];
    for (const s of [1, -1]) {
      const e = new THREE.Group(); e.position.set(s * 0.078, -0.012, face(0.078, -0.012) - 0.004); e.rotation.y = s * 0.32; hd.add(e); this.eyes.push(e);
      mesh(ball, black, e, [0, 0, 0], [0.0225, 0.0315, 0.012]);
      mesh(ball, pale, e, [0.007, 0.012, 0.0105], [0.0065, 0.0075, 0.004]);
      mesh(ball, S('#e58f78', 0.8), hd, [s * 0.118, -0.068, face(0.118, -0.068) - 0.006], [0.03, 0.018, 0.009], [0, s * 0.55, 0]);
      const b = new THREE.CatmullRomCurve3([-0.028, 0, 0.028].map((x, i) => { const X = s * 0.08 + x, Y = 0.045 + (i === 1 ? 0.009 : 0); return V(X, Y, face(X, Y) + 0.002); }));
      mesh(new THREE.TubeGeometry(b, 12, 0.0075, 8), hair, hd);
    }
    mesh(ball, skin, hd, [0, -0.045, face(0, -0.045) + 0.004], [0.017, 0.014, 0.016]);
    const smile = new THREE.CatmullRomCurve3([-0.034, -0.012, 0.014, 0.038].map((x, i) => { const Y = -0.09 - [0, 0.0095, 0.009, -0.004][i]; return V(x, Y, face(x, Y) + 0.001); }));
    mesh(new THREE.TubeGeometry(smile, 20, 0.0048, 8), black, hd);
    /* Sonnenbrille: zwei schwarze Gläser, Steg und Bügel bis hinter die Ohren */
    const glasses = (this.glasses = new THREE.Group()), frame = S('#19181a', 0.3), lens = S('#0d0c0e', 0.08), shine = S('#ffffff', 0.3, { transparent: true, opacity: 0.34 }); glasses.visible = false; hd.add(glasses);
    for (const s of [1, -1]) {
      const eye = new THREE.Group(), outline = (k) => { const q = new THREE.Shape(), w = 0.062 * k, u = 0.036 * k, d = 0.044 * k, r = 0.024 * k; q.moveTo(-w + r, u); q.lineTo(w - r * 0.5, u * 1.08); q.quadraticCurveTo(w * 1.04, u, w, u - r); q.lineTo(w * 0.86, -d + r); q.quadraticCurveTo(w * 0.76, -d, w * 0.76 - r, -d); q.lineTo(-w * 0.7 + r, -d); q.quadraticCurveTo(-w * 0.82, -d, -w * 0.9, -d + r); q.lineTo(-w, u - r); q.quadraticCurveTo(-w, u, -w + r, u); return q; };
      eye.position.set(s * 0.08, -0.008, 0.234); eye.rotation.y = s * 0.3; eye.scale.x = s; glasses.add(eye);
      mesh(new THREE.ExtrudeGeometry(outline(1), { depth: 0.01, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 8 }), frame, eye, [0, 0, 0]); mesh(new THREE.ShapeGeometry(outline(0.86), 8), lens, eye, [0, -0.001, 0.0146]);
      const glint = new THREE.Shape([[-0.03, 0.026], [-0.014, 0.026], [-0.034, -0.03], [-0.044, -0.022]].map((q) => new THREE.Vector2(...q))); mesh(new THREE.ShapeGeometry(glint), shine, eye, [0.012, 0, 0.0152]);
      for (const m of eye.children) m.material.side = THREE.DoubleSide;
      const arm = new THREE.CatmullRomCurve3([V(s * 0.138, 0.012, 0.215), V(s * 0.2, 0.012, 0.17), V(s * 0.247, 0.008, 0.08), V(s * 0.254, -0.004, 0.02)]); mesh(new THREE.TubeGeometry(arm, 24, 0.0072, 8), frame, glasses);
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.026, 0.008, 0.25), V(0, 0.016, 0.258), V(0.026, 0.008, 0.25)]), 12, 0.0075, 8), frame, glasses);
    // Haarsträhnen unter der Kapuze
    for (const [x, y, r, l] of [[-0.135, 0.135, 0.75, 0.07], [-0.075, 0.155, 0.42, 0.085], [-0.005, 0.163, 0.12, 0.09], [0.066, 0.158, -0.28, 0.085], [0.132, 0.135, -0.7, 0.07]])
      mesh(ball, hair, hd, [x, y, face(x, y) - 0.002], [0.042, l, 0.026], [-0.42, x * 1.6, r]);

    /* Kordeln */
    for (const s of [1, -1]) {
      const c = new THREE.CatmullRomCurve3([V(s * 0.05, 0.46, 0.125), V(s * 0.055, 0.42, 0.158), V(s * 0.05, 0.36, 0.172), V(s * 0.054, s > 0 ? 0.29 : 0.31, 0.176)]);
      W(new THREE.TubeGeometry(c, 24, 0.0062, 8), white, torso);
      W(new THREE.CapsuleGeometry(0.0085, 0.02, 4, 8), red, torso, [s * 0.054, s > 0 ? 0.28 : 0.3, 0.176]);
    }

    /* Shirt: vorn und hinten je eine Hälfte, der Druck sitzt nur vorn */
    const cloth = (this.cloth = S('#242227', 0.92, { side: THREE.DoubleSide })), print = (this.print = S('#ffffff', 0.92, { side: THREE.DoubleSide })), trim = (this.trim = S('#242227', 0.95));
    const cut = [[0.2, -0.075], [0.214, -0.078], [0.219, -0.06], [0.216, 0.02], [0.212, 0.12], [0.211, 0.22], [0.212, 0.3], [0.207, 0.355], [0.19, 0.4], [0.16, 0.436], [0.125, 0.462], [0.095, 0.476]].map((q) => new THREE.Vector2(...q));
    const side = new THREE.SplineCurve(cut).getPoints(44);
    for (const back of [0, 1]) {
      const g = new THREE.LatheGeometry(side, 32, back ? Math.PI / 2 : -Math.PI / 2, Math.PI), q = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < q.count; i++) uv.setXY(i, 0.5 + q.getX(i) / 0.66, (0.47 - q.getY(i)) / 0.55);
      L(g, back ? cloth : print, torso, [0, 0, 0], [1, 1, 0.8]);
    }
    L(new THREE.TorusGeometry(0.092, 0.013, 12, 40), trim, torso, [0, 0.474, 0.0], [1.04, 0.86, 1], [Math.PI / 2 + 0.1, 0, 0]);
    /* Haare statt Kapuze */
    const mop = new THREE.SphereGeometry(1, 72, 48, 0, Math.PI * 2, 1.0, Math.PI - 1.0).rotateX(Math.PI / 2 + 0.42), mp = mop.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      v.fromBufferAttribute(mp, i); const n = v.clone(), wave = Math.sin(n.x * 11 + n.z * 4) * Math.sin(n.y * 7 - n.z * 9 + 1) * 0.011 * Math.min(1, Math.max(0, n.y + 0.5) * 2);
      v.set(n.x * (0.256 + wave), n.y * (0.25 + wave), 0.012 + n.z * (0.25 + wave)); if (n.y > 0) v.y += n.y * n.y * 0.022;
      // Am Haaransatz und vor den Ohren verschwinden die Haare im Kopf, damit kein Spalt bleibt
      const edge = Math.max(0, 1 - Math.floor(i / 73) / 5), jaw = Math.min(1, Math.max(0, (-0.22 - n.y) / 0.16)) * Math.min(1, Math.max(0, (n.z + 0.32) / 0.2)), into = Math.min(1, edge * edge + jaw);
      v.set(mix(v.x, n.x * 0.226, into), mix(v.y, n.y * 0.216, into), mix(v.z, 0.018 + n.z * 0.212, into));
      if (v.y < -0.1 && !into) { const q = Math.min(1, (-0.1 - v.y) / 0.13); v.x *= 1 - q * 0.3; v.z = 0.012 + (v.z - 0.012) * (1 - q * 0.22); }
      mp.setXYZ(i, v.x, v.y, v.z);
    }
    mop.computeVertexNormals(); this.hair.push(mesh(mop, hair, hd));
    for (const [x, y, z, sx, sy, sz, rx, rz] of [[0.02, 0.262, 0.05, 0.075, 0.03, 0.09, 0.3, -0.25], [-0.085, 0.24, 0.07, 0.07, 0.032, 0.085, 0.3, 0.45], [0.11, 0.232, 0.04, 0.07, 0.03, 0.09, 0.2, -0.6], [0.0, 0.25, -0.08, 0.08, 0.03, 0.09, -0.45, 0.2], [-0.12, 0.205, -0.07, 0.07, 0.03, 0.09, -0.4, 0.75], [0.13, 0.19, -0.09, 0.06, 0.03, 0.085, -0.5, -0.8], [0.03, 0.17, -0.2, 0.075, 0.03, 0.08, -1, -0.15], [-0.07, -0.13, -0.19, 0.05, 0.05, 0.03, 0.35, 0.2], [0.05, -0.14, -0.195, 0.05, 0.055, 0.03, 0.35, -0.15]])
      (y > 0 ? this.tufts : this.hair).push(mesh(ball, hair, hd, [x, y, z], [sx, sy, sz], [rx, 0, rz]));
    for (const s of [1, -1]) this.hair.push(mesh(ball, skin, hd, [s * 0.243, -0.035, 0.03], [0.022, 0.042, 0.032], [0, 0, s * -0.12]));

    /* Mütze und Cap, beide sitzen leicht nach hinten gekippt auf dem Kopf */
    const hat = (this.hat = new THREE.Group()); hat.position.set(0, 0.03, 0.004); hat.rotation.x = -0.16; hd.add(hat);
    const H1 = (k, geo, mat, ...a) => { const m = mesh(geo, mat, hat, ...a); this.hats[k].push(m); return m; }, V2 = (l) => l.map((q) => new THREE.Vector2(...q));
    const ribbed = (pts, seg, amp) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(V2(pts)).getPoints(36), seg), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), R = Math.hypot(x, z), k = 1 + (Math.sin(Math.atan2(x, z) * 44) * amp * Math.min(1, R * 9)) / Math.max(R, 0.05); q.setXYZ(i, x * k, q.getY(i), z * k); } g.computeVertexNormals(); return g; };
    H1('beanie', ribbed([[0.272, 0.06], [0.284, 0.12], [0.279, 0.18], [0.245, 0.248], [0.17, 0.297], [0.08, 0.318], [0.001, 0.322]], 264, 0.0022), hatM);
    H1('beanie', ribbed([[0.272, 0.035], [0.29, 0.03], [0.301, 0.045], [0.304, 0.085], [0.302, 0.125], [0.29, 0.138], [0.276, 0.13]], 264, 0.0026), hatM);
    H1('beanie', new THREE.BoxGeometry(0.075, 0.036, 0.008), S('#e9e4df', 0.8), [0, 0.085, 0.304]);
    const dome = new THREE.LatheGeometry(new THREE.SplineCurve(V2([[0.27, 0.05], [0.28, 0.1], [0.275, 0.16], [0.243, 0.226], [0.17, 0.274], [0.08, 0.296], [0.001, 0.3]])).getPoints(36), 72); H1('cap', dome, hatM);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = [[0.271, 0.05], [0.281, 0.1], [0.276, 0.16], [0.244, 0.227], [0.171, 0.275], [0.08, 0.297], [0.004, 0.301]].map(([R, y]) => V(Math.sin(a) * R, y, Math.cos(a) * R)); H1('cap', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 24, 0.0032, 6), hatM); }
    H1('cap', ball, S('#d62c26', 0.7), [0, 0.302, 0], [0.02, 0.012, 0.02]);
    { // Schirm: ein Bogen vor der Stirn, zu den Seiten nach unten gewölbt
      const nu = 36, ring = 10, pos = [], idx = [];
      for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, a = u * 1.05, d = 0.175 * Math.sqrt(Math.max(0, 1 - u * u)) ** 1.1; for (let j = 0; j < ring; j++) { const b = (j / ring) * Math.PI * 2, R = 0.262 + d * (0.5 + 0.5 * Math.cos(b)), th = 0.0075 * Math.sin(b); pos.push(Math.sin(a) * (0.262 + (R - 0.262) * 0.72), 0.068 - u * u * 0.05 - (R - 0.262) * 0.22 + th, Math.cos(a) * 0.262 + (R - 0.262)); } }
      for (let i = 0; i < nu; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + ((j + 1) % ring); idx.push(a, a + ring, b, b, a + ring, b + ring); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
      H1('cap', g, S('#d62c26', 0.85, { side: THREE.DoubleSide }));
    }

    /* Arme */
    const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
    const armR = (t) => mix(0.079, 0.06, t) + 0.01 * bump(t, 0.82, 0.12) + 0.0025 * Math.sin(t * 34) * bump(t, 0.55, 0.2);
    const legR = (t) => mix(0.108, 0.078, t) + 0.016 * bump(t, 0.9, 0.09) - 0.012 * bump(t, 1.0, 0.03);
    const skinR = (t) => mix(0.054, 0.043, t) + 0.005 * bump(t, 0.66, 0.16), sleeveR = (t) => mix(0.081, 0.097, t) - 0.006 * bump(t, 1, 0.05);
    this.arms = []; this.legs = [];
    for (const s of [1, -1]) {
      const l = new Limb(armR, hoodie, [1.4, 1.6]); this.root.add(l.mesh);
      const bare = new Limb(skinR, skin), sleeve = new Limb(sleeveR, cloth), cap = L(ball, cloth, this.root, [0, 0, 0], [0.083, 0.083, 0.083]); this.root.add(bare.mesh, sleeve.mesh); light.push(bare.mesh, sleeve.mesh); warm.push(l.mesh);
      const sh = W(ball, hoodie, this.root, [0, 0, 0], [0.084, 0.084, 0.084]);
      const hand = new THREE.Group(); hand.scale.setScalar(1.14); this.root.add(hand);
      const cuff = [[0.046, 0.03], [0.056, 0.026], [0.059, 0.0], [0.056, -0.026], [0.044, -0.03]].map((p) => new THREE.Vector2(...p));
      const cf = W(new THREE.LatheGeometry(cuff.reverse(), 28), rib, this.root);
      mesh(ball, skin, hand, [0, -0.05, 0], [0.036, 0.054, 0.048]);
      L(ball, skin, hand, [0, 0, 0], [0.0385, 0.036, 0.0385]);
      for (let i = 0; i < 4; i++) mesh(new THREE.CapsuleGeometry(0.0145, 0.034, 6, 12), skin, hand, [-s * 0.006, -0.1 + Math.abs(i - 1.4) * 0.006, (i - 1.5) * 0.0235], [1, 1, 1], [0, 0, -s * 0.16]);
      mesh(new THREE.CapsuleGeometry(0.0155, 0.032, 6, 12), skin, hand, [-s * 0.014, -0.05, 0.05], [1, 1, 1], [-0.75, 0, 0]);
      this.arms.push({ s, limb: l, shoulder: sh, hand, cuff: cf, bare, sleeve, cap });

      const leg = new Limb(legR, pants, [1, 1], 0.45); this.root.add(leg.mesh);
      const foot = new THREE.Group(); this.root.add(foot);
      const sole = new THREE.Shape(); // Sohle von oben
      const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); pts.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** 0.8 * (0.066 + 0.012 * Math.max(0, q)), Math.sign(q) * Math.abs(q) ** 0.85 * 0.135)); }
      sole.setFromPoints(pts);
      const sg = new THREE.ExtrudeGeometry(sole, { depth: 0.022, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4, curveSegments: 2 });
      mesh(sg, shoe.sole, foot, [0, -0.022, 0.045], [1, 1, 1], [Math.PI / 2, 0, 0]);
      const up = new THREE.SphereGeometry(1, 40, 24), q = up.attributes.position;
      for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); if (y < 0) y *= 0.25; const toe = Math.max(0, z); q.setXYZ(i, x * (0.069 + toe * 0.008), y * mix(0.098, 0.052, Math.min(1, toe * 1.5)), z * 0.137); }
      up.computeVertexNormals();
      mesh(up, shoe.up, foot, [0, -0.02, 0.043]);
      mesh(ball, shoe.toe, foot, [0, -0.02, 0.135], [0.0705, 0.043, 0.054]);
      mesh(new THREE.TorusGeometry(0.053, 0.017, 12, 28), rib, foot, [0, 0.055, 0], [1, 1.1, 1], [Math.PI / 2 - 0.12, 0, 0]);
      for (let i = 0; i < 3; i++) this.laces.push(mesh(new THREE.CapsuleGeometry(0.006, 0.045, 4, 8), shoe.lace, foot, [0, 0.063 - i * 0.0125, 0.056 + i * 0.021], [1, 1, 1], [0, 0, Math.PI / 2]));
      // Riemen der Badelatschen mit drei Streifen, folgt der Form des Fußes
      const band = (z0, z1, off, mat) => { const pos = [], idx = [], na = 26, nz = 6; for (let i = 0; i <= nz; i++) { const z = mix(z0, z1, i / nz), q = (z - 0.043) / 0.137, w1 = Math.sqrt(Math.max(0, 1 - q * q)), toe = Math.max(0, q), e = off * Math.sin((i / nz) * Math.PI) ** 0.4; for (let j = 0; j <= na; j++) { const a = (j / na) * Math.PI; pos.push(Math.cos(a) * (w1 * (0.069 + toe * 0.008) + 0.002 + e), -0.024 + Math.sin(a) * (w1 * mix(0.098, 0.056, Math.min(1, toe * 1.5)) + 0.004 + e), z); } } for (let i = 0; i < nz; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j; idx.push(a, a + na + 1, a + 1, a + 1, a + na + 1, a + na + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); this.strap.push(mesh(g, mat, foot)); };
      band(0.062, 0.142, 0.011, this.strapM ??= S('#232225', 0.5, { side: THREE.DoubleSide })); for (const z of [0.082, 0.102, 0.122]) band(z - 0.0045, z + 0.0045, 0.0145, this.lineM ??= S('#f4f0eb', 0.6, { side: THREE.DoubleSide }));
      this.legs.push({ s, limb: leg, foot });
    }

    this.pose = blendPose(POSES.stand, POSES.stand, 0);
    this.look = { x: 0, y: 0 };
    this.offset = { type: 0, breathe: 0, wave: 0 };
    this.nextBlink = 2;
    this.dress(look); everyone.add(this);
    this.apply();
  }

  /** Outfit anziehen: { top, head, eyes, legs, feet } mit IDs aus outfits.js. */
  async dress({ top, head, eyes, legs, feet }) {
    this.shaded = eyes === 'shades'; this.shade(this.slip);
    const s = top === 'classic' ? null : item('top', top), hat = item('head', head), leg = item('legs', legs), foot = item('feet', feet), up = !s && !hat.kind; this.tee = !!s; this.want = top;
    const on = (list, v) => { for (const m of list) m.visible = v; };
    on(this.warm, !s); on(this.light, !!s); on(this.hood, up); on(this.hair, !up); on(this.tufts, !up && !hat.kind); // mit Mütze bleibt die Kapuze unten
    for (const k in this.hats) on(this.hats[k], hat.kind === k); if (hat.kind) this.hatM.color.set(hat.color); this.hat.rotation.set(hat.back ? -0.1 : -0.16, hat.back ? Math.PI : 0, 0, 'XYZ');
    this.pants.map = pantsTex(leg); for (const k in this.shoe) this.shoe[k].color.set(foot[k]); on(this.laces, !foot.slides); on(this.strap, !!foot.slides);
    if (!s) return; this.cloth.color.set(s.cloth); this.trim.color.set(s.cloth).multiplyScalar(0.82); if (this.has === top) return;
    const map = await loadTexture(`shirt_${top}.webp`).catch(() => null); if (this.want !== top) return;
    this.has = top; this.print.map = map; this.print.color.set(map ? '#ffffff' : s.cloth); this.print.needsUpdate = true;
  }

  /** Sonnenbrille aufsetzen: k von 0 (in der Hand) bis 1 (sitzt), null: so wie im Kleiderschrank gewählt. */
  shade(k = null) {
    this.slip = k; const g = this.glasses, on = k ?? 1; g.visible = this.shaded || (k !== null && k > 0.02); const f = this.shaded ? 0 : 1 - on;
    g.position.set(-0.05 * f, -0.3 * f, 0.13 * f); g.rotation.set(0.5 * f, 0, -0.35 * f); g.scale.setScalar(this.shaded ? 1 : Math.min(1, 0.3 + on * 4));
  }

  setPose(a, b = a, t = 0) { this.pose = blendPose(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, t); }

  apply() {
    const p = this.pose, o = this.offset;
    this.torso.position.set(...p.hip); this.torso.position.y += o.breathe * 0.004;
    this.torso.rotation.set(...p.torso);
    this.torso.scale.set(1 + o.breathe * 0.006, 1 + o.breathe * 0.004, 1 + o.breathe * 0.012);
    this.head.rotation.set(p.head[0] + this.look.y, p.head[1] + this.look.x, p.head[2], 'YXZ');
    this.torso.updateMatrix();
    for (const a of this.arms) {
      const L = a.s > 0, sh = V(a.s * 0.172, 0.392, 0).applyMatrix4(this.torso.matrix);
      const h = V(...(L ? p.hl : p.hr)), r = L ? p.hlr : p.hrr;
      if (o.type) { h.y += Math.max(0, Math.sin(o.t * 17 + a.s * 1.3)) * 0.016 * o.type; h.x += Math.sin(o.t * 3.1 + a.s) * 0.018 * o.type; }
      if (!L && o.wave) { h.x += Math.sin(o.t * 9) * 0.05 * o.wave; }
      const e = joint(sh, h, 0.23, 0.24, V(...(L ? p.pl : p.pr)));
      if (this.tee) {
        const end = sh.clone().lerp(e, 0.86); a.cap.position.copy(sh); a.bare.set(sh, e, h, V(a.s, 0, 0.01)); a.sleeve.set(sh, sh.clone().lerp(end, 0.5), end, V(a.s, 0, 0.01));
      } else { a.shoulder.position.copy(sh); a.limb.set(sh, e, h, V(a.s, 0, 0.01)); }
      const dir = V().subVectors(h, e).normalize();
      a.cuff.position.copy(h); a.cuff.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
      a.hand.position.copy(h);
      a.hand.rotation.set(...r); if (!L && o.wave) a.hand.rotation.z += Math.sin(o.t * 9) * 0.25 * o.wave;
    }
    for (const l of this.legs) {
      const L = l.s > 0, f = V(...(L ? p.fl : p.fr)), hp = V(l.s * 0.088, -0.03, 0).applyMatrix4(this.torso.matrix), an = f.clone().add(V(0, 0.05, -0.0));
      const k = joint(hp, an, p.leg[0], p.leg[0], V(...(L ? p.kl : p.kr)));
      l.limb.set(hp, k, an, V(l.s, 0, 0));
      l.foot.position.copy(f); l.foot.rotation.set(...(L ? p.flr : p.frr));
    }
  }

  /** Pro Bild aufrufen: atmen, blinzeln, tippen, winken. */
  tick(t, dt) {
    const o = this.offset; o.t = t; o.breathe = Math.sin(t * 1.9);
    this.nextBlink -= dt;
    const b = this.nextBlink < 0.13 ? Math.abs(this.nextBlink - 0.065) / 0.065 : 1;
    for (const e of this.eyes) e.scale.y = Math.max(0.08, Math.min(1, b));
    if (this.nextBlink < 0) this.nextBlink = 1.6 + Math.random() * 3.4;
    this.apply();
  }

  /** Hologramm: eine zweite Haut aus denselben Formen, die von unten nach oben die normale ersetzt. */
  hologram(hot) {
    const U = (this.holo = { level: { value: -1 }, time: { value: 0 }, hot: { value: hot }, inv: { value: new THREE.Matrix4() }, flash: { value: 0 } });
    const mat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: true,
      vertexShader: 'uniform mat4 inv;varying vec3 vN,vV;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=(inv*w).y;vec4 m=viewMatrix*w;vV=-m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform float level,time,flash;uniform vec3 hot;varying vec3 vN,vV;varying float vY;
        void main(){ if(vY>level) discard; float f=1.-abs(dot(normalize(vN),normalize(vV)));
          float line=.5+.5*sin(vY*420.-time*5.); float a=.10+pow(f,2.2)*1.05+line*.13*(.4+f);
          float edge=smoothstep(.035,0.,level-vY); float band=smoothstep(.05,0.,abs(vY-mod(time*.55,2.6)));
          a+=edge*1.3+band*.35+flash*.6; a*=.94+.06*sin(time*23.+vY*9.);
          gl_FragColor=vec4(mix(hot,vec3(1.,.93,.88),clamp(pow(f,4.)+edge+flash*.5,0.,1.)),clamp(a,0.,1.)); }`,
    });
    this.clip = new THREE.Plane(); this.clipLocal = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1);
    const list = []; this.root.traverse((m) => { if (!m.isMesh) return; m.material.clippingPlanes = [this.clip]; if (!m.userData.inner) list.push(m); });
    for (const m of list) { const c = new THREE.Mesh(m.geometry, mat); c.frustumCulled = false; m.add(c); }
  }
  /** v von 0 (alles normal) bis 1 (alles Hologramm). Nach dem Setzen der Position aufrufen. */
  scan(v, t) {
    const y = v <= 0 ? -1 : -0.05 + v * 1.73; this.root.updateWorldMatrix(true, false);
    this.clipLocal.constant = -y; this.clip.copy(this.clipLocal).applyMatrix4(this.root.matrixWorld);
    this.holo.inv.value.copy(this.root.matrixWorld).invert(); this.holo.level.value = y; this.holo.time.value = t; this.level = y;
  }
}

// Die Hand der Figur: eine weiche Form aus einem Guss statt einzelner Kugeln. Handgelenk, Ballen und Finger sind
// Kapseln, die über eine Abstandsfunktion ineinanderfließen. Daraus entsteht einmal beim Laden ein Netz (Surface Nets).
import * as THREE from 'three';

/** Radius am Handgelenk. Der Unterarm endet genauso dick, dadurch bleibt der Übergang bei jeder Drehung glatt. */
export const WRIST = 0.043;

// Finger zeigen nach -y, Daumen nach +z, Handfläche nach -x (linke Hand). Je Punkt: x, y, z, Radius
const FINGERS = [
  [[0.004, -0.08, -0.036, 0.0155], [-0.004, -0.112, -0.044, 0.0142], [-0.015, -0.131, -0.046, 0.0132]],
  [[0.005, -0.086, -0.013, 0.0165], [-0.003, -0.124, -0.0165, 0.0152], [-0.015, -0.149, -0.0175, 0.014]],
  [[0.005, -0.087, 0.0125, 0.0168], [-0.002, -0.127, 0.0135, 0.0156], [-0.013, -0.153, 0.0135, 0.0144]],
  [[0.004, -0.083, 0.037, 0.0163], [-0.002, -0.12, 0.0425, 0.0152], [-0.012, -0.143, 0.044, 0.0142]],
];
const THUMB = [[0, -0.034, 0.02, 0.022], [-0.01, -0.058, 0.055, 0.0185], [-0.02, -0.089, 0.073, 0.0158]];

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function capsule(x, y, z, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (a[3] + (b[3] - a[3]) * t);
}
const chain = (x, y, z, c) => Math.min(capsule(x, y, z, c[0], c[1]), capsule(x, y, z, c[1], c[2]));
function dist(x, y, z) {
  const qx = Math.abs(x - 0.002) - 0.008, qy = Math.abs(y + 0.064) - 0.02, qz = Math.abs(z) - 0.0235;
  const palm = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - 0.0255;
  const f = FINGERS.reduce((d, c) => smin(d, chain(x, y, z, c), 0.0065), 1);
  return Math.min(smin(smin(smin(palm, f, 0.016), chain(x, y, z, THUMB), 0.022), Math.hypot(x, y - 0.004, z) - WRIST + 0.003, 0.034), Math.hypot(x, y, z) - WRIST + 0.0005);
}

const cache = {};
/** side: 1 = linke Hand, -1 = rechte Hand (gespiegelt). */
export function handGeometry(side) {
  if (cache[side]) return cache[side];
  const H = 0.0042, O = [-0.054, -0.178, -0.07], S = [27, 54, 41], at = (i, j, k) => i + S[0] * (j + S[1] * k), D = new Float32Array(S[0] * S[1] * S[2]), id = new Int32Array(D.length).fill(-1);
  for (let k = 0; k < S[2]; k++) for (let j = 0; j < S[1]; j++) for (let i = 0; i < S[0]; i++) D[at(i, j, k)] = dist(O[0] + i * H, O[1] + j * H, O[2] + k * H);
  const pos = [], nor = [], idx = [], E = 0.0008;
  for (let k = 0; k < S[2] - 1; k++) for (let j = 0; j < S[1] - 1; j++) for (let i = 0; i < S[0] - 1; i++) {
    let n = 0, x = 0, y = 0, z = 0;
    for (let e = 0; e < 12; e++) { // Schnittpunkte auf den zwölf Kanten der Zelle mitteln
      const ax = e >> 2, u = e & 1, v = (e >> 1) & 1, a = [0, 0, 0]; a[(ax + 1) % 3] = u; a[(ax + 2) % 3] = v; const b = a.slice(); b[ax] = 1;
      const p = D[at(i + a[0], j + a[1], k + a[2])], q = D[at(i + b[0], j + b[1], k + b[2])]; if (p < 0 === q < 0) continue;
      const t = p / (p - q); a[ax] = t; x += a[0]; y += a[1]; z += a[2]; n++;
    }
    if (!n) continue;
    let X = O[0] + (i + x / n) * H, Y = O[1] + (j + y / n) * H, Z = O[2] + (k + z / n) * H, g;
    for (let r = 0; r < 3; r++) { // auf die Fläche ziehen, die letzte Steigung ist die Normale
      g = [dist(X + E, Y, Z) - dist(X - E, Y, Z), dist(X, Y + E, Z) - dist(X, Y - E, Z), dist(X, Y, Z + E) - dist(X, Y, Z - E)]; const l = Math.hypot(...g) || 1; g = g.map((c) => c / l);
      if (r < 2) { const d = dist(X, Y, Z); X -= g[0] * d; Y -= g[1] * d; Z -= g[2] * d; }
    }
    id[at(i, j, k)] = pos.length / 3; pos.push(X * side, Y, Z); nor.push(g[0] * side, g[1], g[2]);
  }
  const step = [1, S[0], S[0] * S[1]];
  for (let k = 1; k < S[2] - 1; k++) for (let j = 1; j < S[1] - 1; j++) for (let i = 1; i < S[0] - 1; i++) for (let ax = 0; ax < 3; ax++) {
    const c = at(i, j, k), p = D[c] < 0, q = D[c + step[ax]] < 0; if (p === q) continue;
    const u = step[(ax + 1) % 3], v = step[(ax + 2) % 3], a = id[c - u - v], b = id[c - v], d = id[c], e = id[c - u];
    if (p === side > 0) idx.push(a, b, d, a, d, e); else idx.push(a, d, b, a, e, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx);
  return (cache[side] = g);
}

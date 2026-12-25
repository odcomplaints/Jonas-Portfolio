// Der Korbwurf: aus jeder Lage vor den Korb, dann der Stepback, ein großer Sprung nach hinten, und Sprungwurf mit beiden Händen.
// plan() legt einen Wurf ab der augenblicklichen Lage fest, at(t) liefert die Figur t Sekunden danach. Ein neuer Wurf kann jederzeit
// aus dem laufenden heraus geplant werden, deshalb gibt es keine Wartezeit.
import { POSES, blendPose } from './figure.js';
import { walk, STRIDE } from './break.js';
import { TRICKS } from './tricks.js';

const PI = Math.PI, TAU = 2 * PI, clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Winkel a um ganze Drehungen so verschieben, dass er möglichst nah an b liegt. */
const near = (a, b) => a + Math.round((b - a) / TAU) * TAU;
const B = { ...POSES.stand, leg: [0.246] };
/** Beide Hände spiegelgleich: x halber Abstand, y Höhe, z nach vorn, r Neigung der Finger (-1.5 nach vorn, -PI nach oben). */
const both = ([x, y, z, r], o) => ({ ...B, hl: [x, y, z], hr: [-x, y, z], hlr: [r, 0, 0.12], hrr: [r, 0, -0.12], pl: [0.75, -0.8, 0.1], pr: [-0.75, -0.8, 0.1], ...o });
const HOLD = both([0.1, 0.82, 0.35, -1.7], { torso: [0.2, 0, 0], head: [-0.18, 0, 0], hip: [0, 0.54, -0.03], kl: [0.25, 0.1, 1], kr: [-0.25, 0.1, 1] });
const AIR = both([0.1, 0.95, 0.33, -1.9], { torso: [-0.2, 0, 0], head: [0.02, 0, 0], hip: [0, 0.6, 0], fl: [0.13, 0.17, 0.27], fr: [-0.13, 0.12, -0.13], flr: [-0.45, 0.1, 0], frr: [0.4, -0.1, 0] });
const LAND = both([0.1, 1.05, 0.31, -2.2], { torso: [0.06, 0, 0], head: [-0.2, 0, 0], hip: [0, 0.49, -0.03], fl: [0.14, 0.075, 0.08], fr: [-0.14, 0.075, -0.06], kl: [0.3, 0.1, 1], kr: [-0.3, 0.1, 1] });
const AIM = both([0.1, 1.2, 0.27, -2.5], { torso: [-0.13, 0, 0], head: [-0.22, 0, 0], hip: [0, 0.6, 0] });
const FREE = both([0.115, 1.37, 0.37, -2.3], { torso: [0.02, 0, 0], head: [-0.3, 0, 0], hip: [0, 0.61, 0] });
const DONE = both([0.13, 1.33, 0.4, -1.25], { torso: [0.06, 0, 0], head: [-0.28, 0, 0], hip: [0, 0.6, 0] });
const chain = (t, keys) => { let i = keys.length - 1; while (i && t < keys[i][0]) i--; const a = keys[i], b = keys[i + 1]; return b ? blendPose(a[1], b[1], ease(t, a[0], b[0])) : a[1]; };

/** Freie Fläche vor dem Schreibtisch, auf der die Figur nach dem Stepback landen darf. */
const ZONE = { x: [-1.25, 0.72], z: [0.55, 1.08] }, BACK = 0.6, SPOT = { x: -0.78, z: 0.98, yaw: 0.6 };
/** Danach geht es sofort weiter: so lange nach dem Loslassen kann der nächste Wurf beginnen. */
export const NEXT = 0.1, BURST = 0.09;

/**
 * s: Lage beim Tastendruck { x, y, z, yaw, pose, chair, ball?, seat? }, to: Ort des Korbs.
 * trick: Name aus tricks.js vor dem Stepback. spin: Stepback mit ganzer Drehung.
 */
export function plan(s, to, { trick, spin } = {}) {
  const y0 = s.y || 0; let bx = s.x - to.x, bz = s.z - to.z, l = Math.hypot(bx, bz) || 1; bx /= l; bz /= l;
  const lim = (v, [a, b]) => Math.min(b, Math.max(a, v)), L = { x: lim(s.x + bx * BACK, ZONE.x), z: lim(s.z + bz * BACK, ZONE.z) };
  if (L.z < 0.8 && Math.abs(L.x + 0.12) < 0.6) L.z = 0.8;
  bx = L.x - to.x; bz = L.z - to.z; l = Math.hypot(bx, bz) || 1; bx /= l; bz /= l; const F = { x: L.x - bx * BACK, z: L.z - bz * BACK };
  const far = Math.hypot(F.x - s.x, F.z - s.z), hop = s.seat || far > 0.42 || s.pose.hip[1] > 0.8 || s.pose.hip[1] < 0.42, T = trick ? TRICKS[trick] : null;
  const f = hop ? 0.24 + Math.min(0.2, far * 0.14) : 0.13 + far * 0.1, g = f + (T ? T.len + 0.16 : 0.03), u = g + 0.27, d = u + 0.07, a = d + 0.1, r = a + 0.09, e = r + 0.13, w = r + 0.62;
  const face = near(Math.atan2(-bx, -bz), s.yaw), dist = Math.hypot(SPOT.x - L.x, SPOT.z - L.z), go = 0.35 + dist / 1.25, off = near(dist > 0.15 ? Math.atan2(SPOT.x - L.x, SPOT.z - L.z) : SPOT.yaw, face), end = near(SPOT.yaw, off);
  const chair = Math.PI / 2 + Math.round(((s.chair || 0) - Math.PI / 2) / TAU) * TAU;
  const cues = [[0.02, 'grab', 0.5], ...(T ? T.cues.map(([t, ...c]) => [f + 0.08 + t, ...c]) : []), [g + 0.02, 'whoosh', 0.35], [u, 'step', 0.9], [a, 'whoosh', 0.7]];
  for (let k = 1; k <= Math.round(dist / STRIDE); k++) cues.push([w + 0.2 + (k * STRIDE) / dist * (go - 0.3), 'step', 0.4]);
  return { release: r, len: w + go, fancy: !!T, cues, at(t) {
    let x, z, y = 0, yaw = face, pose, ball = null, roll = 0;
    if (t < g) {
      const k = ease(t, 0, f); x = mix(s.x, F.x, k); z = mix(s.z, F.z, k); yaw = mix(s.yaw, face, ease(t, 0, f * 0.95)); y = y0 * (1 - k) + (hop ? Math.sin(clamp(t / f) * PI) * 0.26 : 0);
      pose = blendPose(s.pose, HOLD, ease(t, 0, f));
      if (T && t > f) { const m = ease(t, f, f + 0.1) * (1 - ease(t, g - 0.09, g)), q = T.at(t - f - 0.08); pose = blendPose(HOLD, q.pose, m); const o = own(HOLD); ball = o.map((v, n) => mix(v, q.ball[n], m)); roll = q.spin; }
    } else if (t < d) {
      const k = clamp((t - g) / (u - g)), q = k * 0.65 + ease(k, 0, 1) * 0.35; x = mix(F.x, L.x, q); z = mix(F.z, L.z, q); y = Math.sin(k * PI) * (spin ? 0.27 : 0.16); if (spin) yaw = face + TAU * ease(k, 0.02, 0.98);
      pose = chain(t, [[g, HOLD], [mix(g, u, 0.45), AIR], [u, LAND], [d, LAND]]);
    } else if (t < w) {
      x = L.x; z = L.z; y = Math.sin(clamp((t - d - 0.03) / 0.4) * PI) * 0.18; pose = chain(t, [[d, LAND], [a, AIM], [r, FREE], [e, DONE], [w, DONE]]);
    } else {
      const k = clamp((t - w) / go), q = ease(k, 0, 1); x = mix(L.x, SPOT.x, q); z = mix(L.z, SPOT.z, q);
      yaw = mix(mix(face, off, ease(t, w, w + 0.25)), end, ease(k, 0.6, 1)); pose = blendPose(DONE, walk(q * dist, Math.sin(k * PI)), ease(t, w, w + 0.22));
    }
    if (t < r && !ball) ball = own(pose);
    if (ball && s.ball) { const m = ease(t, 0, 0.12); ball = ball.map((v, n) => mix(s.ball[n], v, m)); }
    const kick = s.seat || Math.abs((s.chair || 0) - chair) > 0.1 ? ease(t, 0, 0.45) : 1;
    return { x, y, z, yaw, pose, ball: t < r ? ball : null, roll, facing: true, eyes: 1, chair: mix(s.chair || 0, chair, kick) + (s.seat ? Math.sin(clamp(t / 1.3) * PI * 3) * 0.3 * (1 - clamp(t / 1.3)) : 0) };
  } };
}
/** Der Ball liegt zwischen den Handflächen, ein Stück vor den Handgelenken in Richtung der Finger. */
const own = (pose) => { const [r] = pose.hlr; return [(pose.hl[0] + pose.hr[0]) / 2, pose.hl[1] - Math.cos(r) * 0.085, pose.hl[2] - Math.sin(r) * 0.085]; };
/** Punkt aus dem Figurraum ins Zimmer umrechnen. */
export const toRoom = ([x, y, z], { x: X, y: Y, z: Z, yaw }) => ({ x: X + x * Math.cos(yaw) + z * Math.sin(yaw), y: Y + y, z: Z - x * Math.sin(yaw) + z * Math.cos(yaw) });

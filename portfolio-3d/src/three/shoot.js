// Der Korbwurf: Sprungwurf mit beiden Händen, auf Wunsch vorher der Stepback: Fuß vorn aufsetzen, abdrücken, nach hinten
// springen, erst der hintere, dann der vordere Fuß landet. Aufgesetzte Füße bleiben dabei fest am Boden.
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
const DIP = both([0.1, 0.62, 0.3, -1.4], { hl: [0.0, 0.62, 0.32], hr: [-0.2, 0.62, 0.29], torso: [0.36, -0.16, 0], head: [-0.32, 0.14, 0], hip: [0, 0.515, 0.03], kl: [0.2, 0.1, 1], kr: [-0.3, 0.1, 1] });
const AIR = both([0.1, 0.86, 0.34, -1.8], { torso: [0.02, 0, 0], head: [-0.12, 0, 0], hip: [0, 0.585, 0] });
const LAND = both([0.1, 1.05, 0.31, -2.2], { torso: [0.06, 0, 0], head: [-0.2, 0, 0], hip: [0, 0.49, -0.03], fl: [0.14, 0.075, 0.08], fr: [-0.14, 0.075, -0.06], kl: [0.3, 0.1, 1], kr: [-0.3, 0.1, 1] });
const AIM = both([0.1, 1.2, 0.27, -2.5], { torso: [-0.13, 0, 0], head: [-0.22, 0, 0], hip: [0, 0.6, 0] });
const FREE = both([0.115, 1.37, 0.37, -2.3], { torso: [0.02, 0, 0], head: [-0.3, 0, 0], hip: [0, 0.61, 0] });
const DONE = both([0.13, 1.33, 0.4, -1.25], { torso: [0.06, 0, 0], head: [-0.28, 0, 0], hip: [0, 0.6, 0] });
/** Lässig dastehen: Gewicht auf einem Bein, Kopf leicht schräg. */
const COOL = { ...B, hip: [0.035, 0.585, 0], torso: [-0.05, 0, -0.05], head: [-0.1, 0, 0.12] };
/** Sonnenbrille hervorholen und aufsetzen. */
const DRAW = { ...COOL, hr: [-0.12, 1.0, 0.36], hrr: [-2.4, 0, 0.2], pr: [-0.9, -0.6, 0] }, WEAR = { ...COOL, torso: [-0.07, 0, -0.03], hr: [-0.15, 1.27, 0.31], hrr: [-2.7, 0, 0.35], pr: [-1, -0.45, 0.05] };
const chain = (t, keys) => { let i = keys.length - 1; while (i && t < keys[i][0]) i--; const a = keys[i], b = keys[i + 1]; return b ? blendPose(a[1], b[1], ease(t, a[0], b[0])) : a[1]; };

/** Weiche Kurve durch Stützpunkte [Zeit, Wert], ohne Knick in der Geschwindigkeit. */
const glide = (t, k) => {
  let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  const slope = (n) => (n <= 0 || n >= k.length - 1 ? 0 : (k[n + 1][1] - k[n - 1][1]) / (k[n + 1][0] - k[n - 1][0])), [a, p] = k[i], [b, q] = k[i + 1], h = b - a, u = clamp((t - a) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * slope(i) + (3 * u2 - 2 * u3) * q + (u3 - u2) * h * slope(i + 1);
};

/** Freie Fläche vor dem Schreibtisch, auf der die Figur nach dem Stepback landen darf. */
const ZONE = { x: [-1.25, 0.72], z: [0.55, 1.08] }, BACK = 0.6, SPOT = { x: -0.78, z: 0.98, yaw: 0.6 };
/** Danach geht es sofort weiter: so lange nach dem Loslassen kann der nächste Wurf beginnen. */
export const NEXT = 0.1, BURST = 0.09;

/**
 * s: Lage beim Tastendruck { x, y, z, yaw, pose, chair, ball?, seat? }, to: Ort des Korbs.
 * solo: No-Look-Wurf. Gleich nach dem Loslassen dreht sie sich zu uns und sieht dem Ball nicht nach, len ist dann der Moment zum Weggehen.
 * step: mit Stepback, sonst wird dort geworfen, wo die Figur steht. trick: Name aus tricks.js davor. chained: folgt direkt auf einen Wurf.
 */
export function plan(s, to, { step, trick, chained, solo } = {}) {
  const y0 = s.y || 0; let bx = s.x - to.x, bz = s.z - to.z, l = Math.hypot(bx, bz) || 1; bx /= l; bz /= l;
  const lim = (v, [a, b]) => Math.min(b, Math.max(a, v)), back = step ? BACK : 0, L = { x: lim(s.x + bx * back, ZONE.x), z: lim(s.z + bz * back, ZONE.z) };
  if (L.z < 0.8 && Math.abs(L.x + 0.12) < 0.6) L.z = 0.8;
  bx = L.x - to.x; bz = L.z - to.z; l = Math.hypot(bx, bz) || 1; bx /= l; bz /= l; 
  // Steht sie schon frei und ist hinter ihr Platz, beginnt der Stepback genau hier. Sonst erst ein Satz nach vorn.
  const room = !s.seat && s.x > ZONE.x[0] - 0.05 && s.z > ZONE.z[0] - 0.05 && Math.hypot(L.x - s.x, L.z - s.z) > 0.42, F = !step ? L : room ? { x: s.x, z: s.z } : { x: L.x - bx * BACK, z: L.z - bz * BACK };
  const far = Math.hypot(F.x - s.x, F.z - s.z), hop = s.seat || far > 0.42 || s.pose.hip[1] > 0.8 || s.pose.hip[1] < 0.42, T = trick ? TRICKS[trick] : null;
  const f = solo ? 0.4 : hop ? 0.24 + Math.min(0.2, far * 0.14) : 0.13 + far * 0.1, g = f + (T ? T.len + 0.16 : 0.03), p = g + 0.13, o = p + 0.11, u = o + 0.2, v = u + 0.1, d = step ? v + 0.07 : g + 0.07, a = d + 0.1, r = a + 0.09, e = r + 0.13,  gone = r + 0.62;
  let w = solo ? r + 2.6 : gone, hit = r + 1.1; // hit: der Ball schlägt ein, dann sitzt die Sonnenbrille
  const face = near(Math.atan2(-bx, -bz), s.yaw), dist = Math.hypot(SPOT.x - L.x, SPOT.z - L.z), go = 0.35 + dist / 1.25, off = near(dist > 0.15 ? Math.atan2(SPOT.x - L.x, SPOT.z - L.z) : SPOT.yaw, face), end = near(SPOT.yaw, off);
  const chair = Math.PI / 2 + Math.round(((s.chair || 0) - Math.PI / 2) / TAU) * TAU;
  const cues = [[0.02, 'grab', 0.5], ...(T ? T.cues.map(([t, ...c]) => [f + 0.08 + t, ...c]) : []), ...(step ? [[p, 'step', 0.7], [o, 'whoosh', 0.4], [u, 'step', 0.9], [v, 'step', 0.6]] : []), [a, 'whoosh', 0.7]];
  if (solo) cues.push([r + 0.27, 'step', 0.6], [r + 0.56, 'step', 0.4]);
  else for (let k = 1; k <= Math.round(dist / STRIDE); k++) cues.push([w + 0.2 + (k * STRIDE) / dist * (go - 0.3), 'step', 0.4]);
  return { /** Flugzeit des Balls, steht erst beim Loslassen fest. */ lands(fly) { hit = r + Math.max(0.8, fly); w = this.len = hit + 1.5; return hit; },
    /** Wie weit ist die Sonnenbrille schon auf der Nase (0..1)? */ shades: (t) => ease(t, hit - 0.42, hit),
    release: r, calm: step ? d : 0, len: solo ? w : w + go, solo, fancy: !!T, cues, at(t) {
    let x, z, y = 0, yaw = face, pose, ball = null, roll = 0;
    if (t < g) {
      const k = ease(t, 0, f); x = mix(s.x, F.x, k); z = mix(s.z, F.z, k); yaw = mix(s.yaw, face, ease(t, 0, f * 0.95)); y = y0 * (1 - k) + (hop || solo ? Math.sin(clamp(t / f) * PI) * (hop ? 0.26 : 0.09) : 0);
      pose = blendPose(s.pose, HOLD, ease(t, 0, f));
      if (T && t > f) { const m = ease(t, f, f + 0.1) * (1 - ease(t, g - 0.09, g)), q = T.at(t - f - 0.08); pose = blendPose(HOLD, q.pose, m); const o = own(HOLD); ball = o.map((v, n) => mix(v, q.ball[n], m)); roll = q.spin; }
    } else if (t < d) {
      if (!step) { x = L.x; z = L.z; pose = blendPose(HOLD, LAND, ease(t, g, d)); }
      else {
        const q = glide(t, [[g, 0], [p, -0.1], [o, 0.14], [u, 0.86], [d, 1]]); x = mix(F.x, L.x, q); z = mix(F.z, L.z, q); y = Math.sin(clamp((t - o) / (u - o)) * PI) * 0.1;
        pose = { ...chain(t, [[g, HOLD], [p, DIP], [mix(o, u, 0.6), AIR], [u + 0.03, LAND], [d, LAND]]) };
        // Füße in Zimmerkoordinaten: n Anteil des Wegs, i seitlich, j nach vorn, h Höhe, r Neigung
        const c = Math.cos(face), e2 = Math.sin(face), foot = ([n, i, j, h, r]) => { const X = mix(F.x, L.x, n) - x, Z = mix(F.z, L.z, n) - z; return [[X * c - Z * e2 + i, 0.075 + h - y, X * e2 + Z * c + j], [r, 0, 0]]; };
        const go = (from, to, t0, t1, up, tilt) => { const m = clamp((t - t0) / (t1 - t0)), w = ease(m, 0, 1), arc = Math.sin(m * PI); return from.map((v0, n) => mix(v0, to[n], w) + (n === 3 ? arc * up : n === 4 ? tilt * Math.sin(m * TAU) : 0)); };
        const A0 = [0, HOLD.fl[0], HOLD.fl[2], 0, 0], A1 = [0, 0.13, 0.19, 0, 0], B0 = [0, HOLD.fr[0], HOLD.fr[2], 0, 0], A2 = [1, LAND.fl[0], LAND.fl[2], 0, 0], B1 = [1, LAND.fr[0], LAND.fr[2], 0, 0];
        [pose.fl, pose.flr] = foot(t < p ? go(A0, A1, g, p, 0.05, 0) : go(A1, A2, o, v, 0.1, 0.4)); [pose.fr, pose.frr] = foot(go(B0, B1, p + 0.02, u, 0.11, 0.45));
      }
    } else if (t < w) {
      x = L.x; z = L.z; y = Math.sin(clamp((t - d - 0.03) / 0.4) * PI) * (chained && !step ? 0.09 : 0.18); pose = chain(t, [[d, LAND], [a, AIM], [r, FREE], [e, DONE], ...(solo ? [[Math.min(r + 0.55, hit - 0.42), COOL], [hit - 0.36, DRAW], [hit, WEAR], [hit + 0.14, WEAR], [hit + 0.52, POSES.cross], [w - 0.35, POSES.cross], [w, B]] : [[w, DONE]])]);
      if (solo && t > r) {
        const to = near(SPOT.yaw - 0.1, face); yaw = mix(face, to, ease(t, r + 0.05, r + 0.62)); // Der Kopf dreht sich zuerst, der Körper folgt
        const lead = ease(t, r, r + 0.18), nod = Math.sin(clamp((t - hit - 0.6) / 0.36) * PI) * 0.13; pose.head = [mix(pose.head[0], -0.1, lead) + nod, Math.min(1.15, Math.max(-1.15, to - yaw)) * lead, pose.head[2]];
      }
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

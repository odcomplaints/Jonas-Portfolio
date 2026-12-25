// Der Korbwurf: Die Figur dreht sich mit dem Stuhl zum Korb, zielt, wirft mit beiden Händen und dreht sich zurück.
// Der Ball verlässt die Hände immer in Richtung Korb. Aufbau wie breakAt in break.js.
import { POSES, blendPose } from './figure.js';

const PI = Math.PI, clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const SEAT = [-0.12, -0.02], SIT = POSES.sit;
/** Beide Hände spiegelgleich: x halber Abstand, y Höhe, z nach vorn, r Neigung der Finger (-1.5 nach vorn, -PI nach oben). */
const both = (x, y, z, r, o) => ({ ...SIT, hl: [x, y, z], hr: [-x, y, z], hlr: [r, 0, 0.12], hrr: [r, 0, -0.12], pl: [0.75, -0.8, 0.1], pr: [-0.75, -0.8, 0.1], ...o });
const HOLD = both(0.095, 0.9, 0.35, -1.7, { torso: [0.08, 0, 0], head: [0.1, 0, 0] });
const AIM = both(0.1, 1.2, 0.27, -2.5, { torso: [-0.13, 0, 0], head: [-0.22, 0, 0] });
const FREE = both(0.115, 1.37, 0.37, -2.3, { torso: [0.12, 0, 0], head: [-0.3, 0, 0] });
const AFTER = both(0.13, 1.33, 0.4, -1.25, { torso: [0.14, 0, 0], head: [-0.28, 0, 0] });

const T = { grab: 0.35, turned: 1, aim: 1.4, free: 1.56, after: 1.7, watch: 2.95, home: 3.75 };
export const SHOOT_END = 4.05, RELEASE = T.free;
export const SHOOT_CUES = [[0.05, 'paper'], [0.4, 'creak'], [T.aim + 0.04, 'whoosh', 0.7], [T.watch + 0.1, 'creak']];
const KEYS = [[0, SIT], [T.grab, HOLD], [T.turned, HOLD], [T.aim, AIM], [T.free, FREE], [T.after, AFTER], [T.watch - 0.35, AFTER], [T.watch + 0.1, POSES.rest], [T.home, POSES.rest], [SHOOT_END, SIT]];

/** Zustand t Sekunden nach dem Klick. to: Ort des Korbs im Zimmer. */
export function shootAt(t, to) {
  let yaw = Math.atan2(to.x - SEAT[0], to.z - SEAT[1]); if (yaw < 0) yaw += 2 * PI;
  const k = ease(t, 0.25, T.turned) * (1 - ease(t, T.watch, T.home)), kick = Math.sin(clamp((t - T.free) / 0.7) * PI) * 0.05;
  let i = KEYS.length - 1; while (i && t < KEYS[i][0]) i--;
  const a = KEYS[i], b = KEYS[i + 1], u = b && (a[0] === T.aim ? clamp((t - a[0]) / (b[0] - a[0])) ** 1.6 : ease(t, a[0], b[0]));
  const pose = b ? blendPose(a[1], b[1], u) : a[1], turn = PI + (yaw - PI) * k;
  // Der Ball liegt zwischen den Handflächen, ein Stück vor den Handgelenken in Richtung der Finger
  const [r] = pose.hlr, ball = [0, pose.hl[1] - Math.cos(r) * 0.085, pose.hl[2] - Math.sin(r) * 0.085];
  return { x: SEAT[0], y: 0, z: SEAT[1], yaw: turn, chair: turn - PI + kick, pose, ball: t > 0.2 && t < T.free ? ball : null, grow: ease(t, 0.2, T.grab) };
}
/** Punkt aus dem Figurraum ins Zimmer umrechnen. */
export const toRoom = ([x, y, z], { x: X, z: Z, yaw }) => ({ x: X + x * Math.cos(yaw) + z * Math.sin(yaw), y, z: Z - x * Math.sin(yaw) + z * Math.cos(yaw) });

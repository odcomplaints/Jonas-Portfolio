// Der Korbwurf: zum Korb drehen, zielen, mit beiden Händen werfen. Geht im Sitzen (mit dem Stuhl) und im Stehen (mit Sprung).
// Der Ball verlässt die Hände immer in Richtung Korb.
import { POSES, blendPose } from './figure.js';

const PI = Math.PI, clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Beide Hände spiegelgleich: x halber Abstand, y Höhe, z nach vorn, r Neigung der Finger (-1.5 nach vorn, -PI nach oben). */
const both = (base, [x, y, z, r], o) => ({ ...base, hl: [x, y, z], hr: [-x, y, z], hlr: [r, 0, 0.12], hrr: [r, 0, -0.12], pl: [0.75, -0.8, 0.1], pr: [-0.75, -0.8, 0.1], ...o });
const set = (B, low, up) => ({
  hold: both(B, [0.095, 0.9, 0.35, -1.7], { torso: [0.08, 0, 0], head: [0.05, 0, 0], ...low }),
  aim: both(B, [0.1, 1.2 - (low ? 0.05 : 0), 0.27, -2.5], { torso: [-0.13, 0, 0], head: [-0.22, 0, 0], ...low }),
  free: both(B, [0.115, 1.37, 0.37, -2.3], { torso: [0.12, 0, 0], head: [-0.3, 0, 0], ...up }),
  after: both(B, [0.13, 1.33, 0.4, -1.25], { torso: [0.14, 0, 0], head: [-0.28, 0, 0], ...up }),
});
const SIT = { ...set(POSES.sit), rest: POSES.rest }, STAND = { ...set({ ...POSES.stand, leg: [0.246] }, { hip: [0, 0.54, -0.02] }, { hip: [0, 0.61, 0] }), rest: POSES.stand };

const T = { grab: 0.12, turned: 0.42, aim: 0.56, free: 0.66, after: 0.8, watch: 1.75, home: 2.2 };
export const SHOOT_END = 2.45, RELEASE = T.free, AGAIN = 0.22, AFTER = T.after, WATCH = T.watch;
export const SHOOT_CUES = [[0.02, 'paper'], [T.aim + 0.02, 'whoosh', 0.7]];

/**
 * Zustand t Sekunden nach dem Klick. to: Ort des Korbs.
 * b: Ausgangslage { x, z, yaw, pose, chair, seat } und start (Pose und Ball beim Klick). again: Nachwurf, schon zum Korb gedreht.
 */
export function shootAt(t, to, b, again) {
  const P = b.seat ? SIT : STAND; let d = Math.atan2(to.x - b.x, to.z - b.z) - b.yaw; d -= Math.round(d / (2 * PI)) * 2 * PI;
  const k = (again ? 1 : ease(t, 0.04, T.turned)) * (1 - ease(t, T.watch, T.home)), yaw = b.yaw + d * k;
  const keys = [...(again ? [[AGAIN, P.after], [T.turned, P.hold]] : [[0, b.start.pose], [T.grab, P.hold], [T.turned, P.hold]]), [T.aim, P.aim], [T.free, P.free], [T.after, P.after], [T.watch - 0.15, P.after], [T.watch + 0.15, P.rest], [T.home, P.rest], [SHOOT_END, b.pose]];
  let i = keys.length - 1; while (i && t < keys[i][0]) i--;
  const A = keys[i], B = keys[i + 1], pose = B ? blendPose(A[1], B[1], A[0] === T.aim ? clamp((t - A[0]) / (B[0] - A[0])) ** 1.5 : ease(t, A[0], B[0])) : A[1];
  // Der Ball liegt zwischen den Handflächen, ein Stück vor den Handgelenken in Richtung der Finger
  const [r] = pose.hlr, had = !again && b.start.ball, m = had ? ease(t, 0, 0.16) : 1, own = [0, pose.hl[1] - Math.cos(r) * 0.085, pose.hl[2] - Math.sin(r) * 0.085];
  const jump = b.seat ? 0 : Math.sin(clamp((t - T.aim) / 0.36) * PI) * 0.15, kick = b.seat ? Math.sin(clamp((t - T.free) / 0.6) * PI) * 0.05 : 0;
  return { x: b.x, y: jump, z: b.z, yaw, chair: b.seat ? yaw - PI + kick : b.chair, pose, eyes: b.eyes, facing: b.facing, ball: t < T.free ? (had ? own.map((v, n) => had[n] + (v - had[n]) * m) : own) : null, grow: had ? 1 : ease(t, again ? AGAIN : 0.03, again ? 0.36 : T.grab + 0.08) };
}
/** Punkt aus dem Figurraum ins Zimmer umrechnen. */
export const toRoom = ([x, y, z], { x: X, y: Y, z: Z, yaw }) => ({ x: X + x * Math.cos(yaw) + z * Math.sin(yaw), y: Y + y, z: Z - x * Math.sin(yaw) + z * Math.cos(yaw) });

// Hakken: acht Schläge pro Durchgang. Auf jedem Schlag kickt ein Bein, dazwischen ziehen die Knie hoch und die Figur springt.
import { POSES, blendPose } from './figure.js';

export const BEAT = 60 / 170;
const flip = (v) => [-v[0], v[1], v[2]], turn = (v) => [v[0], -v[1], -v[2]];
/** Spiegelt eine Pose auf die andere Körperseite. */
const mirror = (p) => ({ ...p, torso: turn(p.torso), head: turn(p.head), hip: flip(p.hip), hl: flip(p.hr), hr: flip(p.hl), hlr: turn(p.hrr), hrr: turn(p.hlr), pl: flip(p.pr), pr: flip(p.pl), fl: flip(p.fr), fr: flip(p.fl), flr: turn(p.frr), frr: turn(p.flr), kl: flip(p.kr), kr: flip(p.kl) });
const body = { ...POSES.stand, leg: [0.252], hip: [-0.03, 0.575, -0.03], torso: [0.16, 0.26, 0.05], head: [0.04, -0.2, 0.06],
  hl: [0.2, 0.72, 0.24], hr: [-0.13, 0.95, 0.27], hlr: [-1.2, 0.2, 0.5], hrr: [-2, 0.2, 0.5], pl: [1, -0.4, -0.5], pr: [-1, -0.5, -0.1] };
// Linkes Bein kickt: nach vorne, zur Seite, mit der Hacke über Kreuz
const FRONT = { ...body, fl: [0.1, 0.19, 0.36], flr: [-0.55, 0.1, 0], fr: [-0.1, 0.075, -0.05] };
const SIDE = { ...body, torso: [0.12, 0.1, 0.13], fl: [0.37, 0.16, 0.12], flr: [-0.35, 0.8, 0], fr: [-0.08, 0.075, -0.02], hr: [-0.32, 0.9, 0.2] };
const CROSS = { ...body, torso: [0.2, -0.3, 0.02], head: [0.02, 0.24, 0], fl: [-0.05, 0.13, 0.3], flr: [-0.5, -0.6, 0], fr: [-0.12, 0.075, -0.05], kl: [0.5, 0.2, 1] };
// Zwischen zwei Schlägen: rechtes Knie hoch, bereit für den nächsten Kick
const KNEE = { ...body, hip: [0.02, 0.61, 0], torso: [0.2, 0, 0], head: [-0.02, 0, 0], hl: [0.2, 0.86, 0.26], hr: [-0.2, 0.86, 0.26], hlr: [-1.6, 0, 0.4], hrr: [-1.6, 0, -0.4],
  fr: [-0.1, 0.27, 0.05], frr: [0.35, 0, 0], fl: [0.1, 0.085, 0.02], flr: [0.12, 0.1, 0] };
const LINE = [FRONT, FRONT, FRONT, FRONT, SIDE, SIDE, CROSS, CROSS], KICKS = LINE.map((p, i) => (i % 2 ? mirror(p) : p)), KNEES = LINE.map((_, i) => (i % 2 ? mirror(KNEE) : KNEE));

/** Pose und Sprunghöhe x Sekunden nach Tanzbeginn. */
export function hakken(x) {
  const n = Math.floor(x / BEAT), q = x / BEAT - n, i = ((n % 8) + 8) % 8, j = (i + 1) % 8, s = (a, b) => { const t = Math.min(1, Math.max(0, (q - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Kick kurz halten, schnell anziehen, wieder raus
  const pose = q < 0.55 ? blendPose(KICKS[i], KNEES[i], s(0.18, 0.55)) : blendPose(KNEES[i], KICKS[j], s(0.6, 1));
  return { pose, y: Math.max(0, Math.sin((q - 0.25) / 0.75 * Math.PI)) * 0.06, beat: n };
}

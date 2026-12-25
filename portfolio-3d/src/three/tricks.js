// Balltricks: Dribbeln, durch die Beine, hinter dem Rücken, Ball auf dem Finger. Alles im Figurraum (links = +x, z nach vorn).
// Jeder Trick fängt mit dem Ball in der rechten Hand an und hört dort auch wieder auf, so lassen sie sich beliebig aneinanderreihen.
import { POSES, blendPose } from './figure.js';

const PI = Math.PI, clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const BALL = 0.085;
const GROUND = BALL + 0.012, SIDE = { r: -1, l: 1 };

/* Haltungen: low = tief stehen, split = ein Bein vor, wide = Beine auseinander */
const low = { ...POSES.stand, leg: [0.246], hip: [0, 0.535, -0.05], torso: [0.24, 0, 0], head: [-0.28, 0, 0], kl: [0.3, 0.1, 1], kr: [-0.3, 0.1, 1], fl: [0.16, 0.075, 0.05], fr: [-0.16, 0.075, -0.05] };
const FORM = {
  low, split: { ...low, hip: [0, 0.5, 0], torso: [0.3, -0.15, 0], fl: [0.13, 0.075, 0.23], fr: [-0.13, 0.09, -0.24], frr: [0.35, -0.2, 0] },
  back: { ...low, hip: [0, 0.545, 0.02], torso: [0.12, 0.25, 0], head: [-0.2, -0.2, 0] },
};
/** Ein Ballkontakt: von einer Hand über den Boden in die andere. a, b: Handorte, f: Aufsetzpunkt. */
const HAND = { r: [-0.27, 0.56, 0.24], l: [0.27, 0.56, 0.24] }, PALM = { r: [-1.35, 1.3, 0], l: [-1.35, -1.3, 0] };
const D = (from, to, f, dur, form = 'low', a = HAND[from], b = HAND[to]) => ({ from, to, f, dur, form, a, b });
const RUNS = {
  bounce: [D('r', 'r', [-0.28, 0.27], 0.42), D('r', 'r', [-0.28, 0.27], 0.42)],
  cross: [D('r', 'l', [0, 0.3], 0.34), D('l', 'r', [0, 0.3], 0.34)],
  legs: [D('r', 'l', [0, 0], 0.4, 'split', [-0.24, 0.5, 0.14], [0.26, 0.5, -0.06]), D('l', 'r', [0, 0.32], 0.34, 'low', [0.26, 0.5, -0.06])],
  behind: [D('r', 'l', [0, -0.27], 0.42, 'back', [-0.3, 0.52, -0.08], [0.3, 0.52, -0.06]), D('l', 'r', [0, 0.3], 0.34, 'low', [0.3, 0.52, -0.06])],
};
const under = (h) => [h[0] * 0.97, h[1] - BALL - 0.055, h[2] + 0.075];

function dribble(list) {
  let n = 0; const at0 = list.map((s) => { const a = n; n += s.dur; return a; }), len = n;
  return { len, cues: list.map((s, i) => [at0[i] + s.dur * 0.5, 'bounce', 0.8]), at(k) {
    k = Math.min(len - 1e-4, Math.max(0, k)); let i = list.length - 1; while (k < at0[i]) i--;
    const s = list[i], next = list[i + 1] || s, u = (k - at0[i]) / s.dur, A = under(s.a), B = under(s.b);
    const p = blendPose(FORM[list[i].form], FORM[next.form], ease(u, 0.55, 1));
    // Ball: nach unten beschleunigt, vom Boden zurück in die Hand
    const down = u < 0.5, q = down ? u * 2 : u * 2 - 1, y = down ? mix(A[1], GROUND, q ** 1.35) : mix(GROUND, B[1], 1 - (1 - q) ** 1.35);
    const ball = down ? [mix(A[0], s.f[0], q), y, mix(A[2], s.f[1], q)] : [mix(s.f[0], B[0], q), y, mix(s.f[1], B[2], q)];
    // Hände: die eine drückt den Ball nach unten, die andere wartet und nimmt ihn an
    const push = Math.sin(clamp(u / 0.55) * PI) * 0.09, take = Math.sin(clamp((u - 0.6) / 0.4) * PI) * 0.03;
    for (const h of ['r', 'l']) {
      const side = SIDE[h]; let at = [0.3 * side, 0.6, 0.2], rot = [-0.9, 0, 0.2 * -side];
      if (h === s.from && h === s.to) { at = [s.a[0], s.a[1] - push + take, s.a[2]]; rot = PALM[h]; }
      else if (h === s.from) { const m = ease(u, 0.3, 0.8); at = s.a.map((v, j) => mix(v, at[j], m)); at[1] -= push * (1 - m); rot = PALM[h].map((v, j) => mix(v, rot[j], m)); }
      else if (h === s.to) { const m = ease(u, 0.1, 0.55); at = s.b.map((v, j) => mix(at[j], v, m)); at[1] += take; rot = PALM[h].map((v, j) => mix(rot[j], v, m)); }
      p['h' + h] = at; p['h' + h + 'r'] = rot; p['p' + h] = [0.9 * side, 0, -0.6];
    }
    p.hip = [p.hip[0], p.hip[1] + (down ? -1 : 1) * Math.sin(q * PI) * 0.012, p.hip[2]];
    return { pose: p, ball, spin: k * 9 };
  } };
}

/** Papier war gestern: Ball auf dem Zeigefinger drehen lassen. */
const spin = { len: 2, cues: [[0.25, 'whoosh', 0.25]], at(k) {
  const up = { ...POSES.stand, torso: [-0.04, 0.05, 0.03], head: [-0.24, -0.32, 0.05], hr: [-0.29, 1.13, 0.27], hrr: [-2.9, 0, 0], pr: [-1, -0.5, 0], hl: [0.2, 0.62, 0.09], hlr: [0, 0.5, -1.1], pl: [1, 0, -0.4] }, w = Math.sin(k * 6) * 0.012;
  up.hr = [up.hr[0] + w, up.hr[1], up.hr[2]]; return { pose: up, ball: [-0.29 + w * 0.6, 1.33, 0.3], spin: k * 17 };
} };
/** Ball hochwerfen und mit derselben Hand fangen. */
const TOSS = 1.05, HOLD = { ...POSES.stand, torso: [0, 0.05, 0.02], head: [-0.13, 0, 0.05], hl: [0.2, 0.62, 0.09], hlr: [0, 0.5, -1.1], pl: [1, 0, -0.4], hr: [-0.21, 0.83, 0.29], hrr: [-1.45, -1.4, 0], pr: [-0.7, -0.3, -0.8] };
const toss = { len: TOSS * 2, cues: [], at(k) {
  const p = { ...HOLD }, q = (k / TOSS) % 1, fly = clamp((q - 0.2) / 0.62), h = 4 * fly * (1 - fly) * 0.34, dip = q < 0.2 ? Math.sin((q / 0.2) * PI) * 0.035 : 0, sway = Math.sin(k * 1.1);
  p.hr = [-0.21, 0.83 - dip, 0.29]; p.head = [-0.13 - h * 0.25, sway * 0.03, 0.05]; return { pose: p, ball: [-0.2, p.hr[1] + 0.105 + h, 0.375], spin: k * 4 };
} };
export const TRICKS = { toss, spin, ...Object.fromEntries(Object.entries(RUNS).map(([k, l]) => [k, dribble(l)])) };

const MIX = 0.22;
/** Reiht Tricks aneinander und blendet dazwischen über. */
export function routine(names) {
  let n = 0; const parts = names.map((k) => { const p = { ...TRICKS[k], from: n }; n += p.len; return p; }), len = n;
  return { len, cues: parts.flatMap((p) => p.cues.map(([t, ...c]) => [p.from + t, ...c])), at(k) {
    k = clamp(k / len) * (len - 1e-4); let i = parts.length - 1; while (k < parts[i].from) i--;
    const p = parts[i], q = k - p.from, a = p.at(q), prev = parts[i - 1]; if (!prev || q >= MIX || prev.at === p.at) return a;
    const b = prev.at(prev.len - 1e-3), m = ease(q, 0, MIX); return { pose: blendPose(b.pose, a.pose, m), ball: a.ball.map((v, j) => mix(b.ball[j], v, m)), spin: a.spin };
  } };
}

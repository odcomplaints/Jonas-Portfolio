// Klimmzug-Pause: Wenn auf der Startseite nichts passiert, steht die Figur auf, geht zur Stange,
// macht ein paar Klimmzüge und setzt sich wieder an den Tisch. Hier steht nur der Ablauf über die Zeit.
import * as THREE from 'three';
import { POSES, blendPose } from './figure.js';

const PI = Math.PI, clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const SEAT = [-0.12, -0.02], OUT = [-0.6, 0.06], BAR = [-1.8, -0.735], REPS = 5, REP = 1.3, STRIDE = 0.33;

/* Posen an der Stange: y ist hier die echte Höhe im Zimmer, die Hände bleiben an den Griffen */
const HANDS = { hl: [0.33, 1.945, 0.25], hr: [-0.33, 1.945, 0.25], hlr: [PI, 0, 0], hrr: [PI, 0, 0], pl: [0.7, -1, -0.15], pr: [-0.7, -1, -0.15] };
const legs = (hip, back, lift, k) => ({ hip: [0, hip, 0], fl: [0.1, hip - 0.55 + lift, -back], fr: [-0.1, hip - 0.55 + lift * 0.8, -back * 0.85], flr: [0.75 * k + 0.1, 0.1, 0], frr: [0.75 * k + 0.1, -0.1, 0] });
const HANG = { ...POSES.stand, ...HANDS, leg: [0.238], ...legs(1.225, 0.07, 0.01, 0.6), torso: [0.02, 0, 0], head: [-0.28, 0, 0] };
const TOP = { ...POSES.stand, ...HANDS, leg: [0.238], ...legs(1.555, 0.2, 0.08, 1), torso: [-0.1, 0, 0], head: [-0.16, 0, 0] };
const REACH = { ...POSES.stand, hip: [0, 0.605, 0], head: [-0.42, 0, 0], torso: [-0.05, 0, 0], hl: [0.3, 1.33, 0.14], hr: [-0.3, 1.33, 0.14], hlr: [PI, 0, 0], hrr: [PI, 0, 0], pl: [0.7, -1, -0.15], pr: [-0.7, -1, -0.15] };
const CROUCH = { ...POSES.stand, hip: [0, 0.47, -0.05], torso: [0.36, 0, 0], head: [-0.5, 0, 0], hl: [0.32, 0.5, -0.22], hr: [-0.32, 0.5, -0.22], kl: [0.25, 0.2, 1], kr: [-0.25, 0.2, 1] };
const FLEX = { ...POSES.stand, torso: [-0.07, 0, 0], head: [-0.06, 0.12, 0.08], hl: [0.33, 1.2, 0.05], hr: [-0.33, 1.2, 0.05], hlr: [PI, 0, 0.35], hrr: [PI, 0, -0.35], pl: [1, -0.25, 0], pr: [-1, -0.25, 0] };

const curve = (p) => { const c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 60; return { c, len: c.getLength() }; };
const GO = curve([OUT, [-1.15, 0.14], [-1.68, -0.18], BAR]), HOME = curve([BAR, [-1.6, -0.1], [-1.15, 0.2], OUT]);

/** Schritt in Laufrichtung, abhängig vom zurückgelegten Weg: der Standfuß rutscht nicht. */
function walk(d, amp) {
  const foot = (p) => { p -= Math.floor(p); if (p < 0.5) return [0, STRIDE * (0.5 - 2 * p), 0]; const q = (p - 0.5) * 2, s = q * q * (3 - 2 * q); return [Math.sin(q * PI) * 0.095, STRIDE * (s - 0.5), Math.sin(q * PI) * 0.35 - (q > 0.6 ? (q - 0.6) * 0.7 : 0)]; };
  const ph = d / (2 * STRIDE) + 0.25, l = foot(ph), r = foot(ph + 0.5), sw = Math.cos(ph * 2 * PI) * amp, bob = Math.abs(Math.sin(ph * 2 * PI)) * 0.016 * amp;
  return { ...POSES.stand, leg: [0.246], hip: [Math.sin(ph * 2 * PI) * 0.012 * amp, 0.585 + bob, 0], torso: [0.06 * amp, sw * 0.13, 0], head: [-0.03, -sw * 0.1, Math.sin(ph * 2 * PI) * 0.03 * amp],
    fl: [0.105, 0.075 + l[0] * amp, l[1] * amp], fr: [-0.105, 0.075 + r[0] * amp, r[1] * amp], flr: [l[2] * amp, 0.1, 0], frr: [r[2] * amp, -0.1, 0],
    hl: [0.28, 0.53, -sw * 0.19 + 0.03], hr: [-0.28, 0.53, sw * 0.19 + 0.03], hlr: [sw * 0.5, 0, 0.08], hrr: [-sw * 0.5, 0, -0.08] };
}
const TIME = []; let at = 0; const len = (n) => { const a = at; at += n; TIME.push(a); return a; };
const T = { turn: len(1), rise: len(0.75), go: len(2.3), ready: len(0.75), jump: len(0.42), hang: len(0.55), pull: len(REPS * REP), rest: len(0.5), drop: len(0.34), land: len(0.4), show: len(0.45), flex: len(1.5), home: len(2.5), back: len(0.9), sit: len(0.75), in: len(1) };
export const LENGTH = at;

const chain = (t, keys) => { for (let i = keys.length - 1; i >= 0; i--) if (t >= keys[i][0] || i === 0) { const a = keys[i], b = keys[i + 1]; return b ? blendPose(a[1], b[1], ease(t, a[0], b[0])) : a[1]; } };
const v = new THREE.Vector3(), g = new THREE.Vector3();
function along({ c, len: L }, t, dur, y0, y1) {
  const u = ease(t, 0, dur) * 0.55 + clamp(t / dur) * 0.45, d = u * L; c.getPointAt(u, v); c.getTangentAt(u, g);
  let yaw = Math.atan2(g.x, g.z); const near = mix(y0, y1, u); yaw += Math.round((near - yaw) / (2 * PI)) * 2 * PI;
  yaw = mix(y0, yaw, ease(t, 0, 0.4)); yaw = mix(yaw, y1, ease(t, dur - 0.4, dur));
  const amp = ease(t, 0, 0.3) * (1 - ease(t, dur - 0.3, dur)); return { x: v.x, z: v.z, yaw, pose: walk(d, amp), d };
}

/** Zustand der Figur t Sekunden nach dem Beginn: Ort, Drehung, Pose, Stuhl, Schatten. */
export function breakAt(t) {
  const o = { x: SEAT[0], y: 0, z: SEAT[1], yaw: PI, pose: POSES.sit, chair: PI / 2, squash: 0, air: 0 }, spin = PI / 2;
  if (t < T.rise) { const k = ease(t, 0.25, 1); o.pose = blendPose(POSES.sit, POSES.rest, ease(t, 0, 0.5)); o.yaw = PI + spin * k; o.chair = spin * k; }
  else if (t < T.go) { const k = t - T.rise, m = ease(k, 0.12, 0.75); o.yaw = PI + spin; o.x = mix(SEAT[0], OUT[0], m); o.z = mix(SEAT[1], OUT[1], m); o.pose = chain(k, [[0, POSES.rest], [0.38, POSES.rise], [0.75, walk(0, 0)]]); o.chair = spin + Math.sin(clamp((k - 0.3) / 0.45) * PI) * 0.12; }
  else if (t < T.ready) { Object.assign(o, along(GO, t - T.go, T.ready - T.go, PI + spin, PI)); }
  else if (t < T.home) {
    [o.x, o.z] = BAR; const k = t - T.ready;
    if (t < T.jump) o.pose = chain(k, [[0, walk(0, 0)], [0.32, REACH], [0.42, REACH], [0.75, CROUCH]]);
    else if (t < T.hang) { const q = (t - T.jump) / (T.hang - T.jump); o.pose = chain(q, [[0, CROUCH], [0.22, REACH], [1, HANG]]); if (q > 0.22) o.pose.hip[1] = mix(REACH.hip[1], HANG.hip[1] + 0.03 * Math.sin(q * PI), Math.sin(((q - 0.22) / 0.78) * PI / 2)); o.air = q; }
    else if (t < T.drop) {
      o.air = 1; let up = 0, sway = 0; const p = t - T.pull;
      if (p >= 0 && p < REPS * REP) { const n = Math.floor(p / REP), q = p / REP - n, last = n === REPS - 1; up = last ? ease(q, 0, 0.62) * (1 - ease(q, 0.72, 1)) : ease(q, 0, 0.42) * (1 - ease(q, 0.56, 1)); if (last) { up += Math.sin(q * 60) * 0.012 * up; sway = Math.sin(q * 34) * 0.045 * up; } }
      else sway = 0; const free = (1 - up) * Math.sin((t - T.hang) * 4.2) * Math.exp(-Math.max(0, t - T.hang) * 0.25) * 0.05;
      o.pose = blendPose(HANG, TOP, up); for (const f of ['fl', 'fr']) o.pose[f][2] += free + (f === 'fl' ? sway : -sway); o.pose.head[1] = sway;
    }
    else if (t < T.show) {
      const q = clamp((t - T.drop) / (T.land - T.drop)), l = t - T.land; o.air = 1 - q; if (l < 0) { o.pose = blendPose(HANG, { ...REACH, hl: [0.4, 1.1, 0.1], hr: [-0.4, 1.1, 0.1] }, q); o.pose.hip[1] = mix(HANG.hip[1], 0.58, q * q); for (const f of ['fl', 'fr']) o.pose[f][1] = mix(HANG[f][1], 0.075, q * q); }
      else o.pose = chain(l, [[0, { ...REACH, hip: [0, 0.58, 0], hl: [0.4, 1.1, 0.1], hr: [-0.4, 1.1, 0.1] }], [0.12, CROUCH], [0.4, POSES.stand]]);
    } else { const k = t - T.show, q = ease(k, 0, 0.45); o.yaw = mix(PI, 0.62, q); const pump = Math.sin(clamp((k - 0.8) / 0.9) * PI * 4) * 0.02; o.pose = chain(k, [[0, POSES.stand], [0.25, walk(0.16, 0.6)], [0.5, POSES.stand], [0.75, FLEX], [1.75, FLEX], [1.95, walk(0, 0)]]); if (k > 0.75 && k < 1.75) for (const h of ['hl', 'hr']) { o.pose = { ...o.pose, [h]: [...o.pose[h]] }; o.pose[h][1] += pump; } }
  }
  else if (t < T.back) Object.assign(o, along(HOME, t - T.home, T.back - T.home, 0.62, PI / 2));
  else if (t < T.sit) { const k = (t - T.back) / (T.sit - T.back); [o.x, o.z] = OUT; o.yaw = mix(PI / 2, -PI / 2, ease(k, 0, 1)); o.pose = walk(k * STRIDE * 4, Math.sin(k * PI) * 0.45); }
  else if (t < T.in) { const k = t - T.sit, m = ease(k, 0, 0.6); o.yaw = -PI / 2; o.x = mix(OUT[0], SEAT[0], m); o.z = mix(OUT[1], SEAT[1], m); o.pose = chain(k, [[0, walk(0, 0)], [0.36, POSES.rise], [0.75, POSES.rest]]); }
  else { const k = t - T.in, q = ease(k, 0, 0.75); o.yaw = -PI / 2 - spin * q; o.chair = spin * (1 - q); o.pose = blendPose(POSES.rest, POSES.sit, ease(k, 0.45, 1)); }
  return o;
}

/** Töne an festen Stellen des Ablaufs. */
const steps = (from, { len: L }, dur) => { const o = []; let last = -1; for (let i = 0; i <= 200; i++) { const k = (i / 200) * dur, u = ease(k, 0, dur) * 0.55 + (k / dur) * 0.45, n = Math.floor((u * L) / STRIDE + 0.5); if (n !== last && i) o.push([from + k, 'step', 0.4]); last = n; } return o; };
export const CUES = [[0.25, 'creak'], [T.rise + 0.2, 'creak'], ...steps(T.go, GO, T.ready - T.go), [T.jump, 'whoosh', 0.6], [T.hang, 'grab'],
  ...Array.from({ length: REPS }, (_, i) => [T.pull + i * REP + 0.04, i === REPS - 1 ? 'strain' : 'pull']), [T.land, 'thud', 0.8], [T.flex + 0.2, 'done', 0.7],
  ...steps(T.home, HOME, T.back - T.home), [T.back + 0.25, 'step', 0.35], [T.back + 0.6, 'step', 0.35], [T.sit + 0.5, 'creak'], [T.in + 0.2, 'creak']].sort((a, b) => a[0] - b[0]);

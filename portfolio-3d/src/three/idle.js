// Was die Figur von sich aus tut: Klimmzüge, am Automaten spielen, Liegestütze, in die Kamera schauen.
// Jede Aktion ist { len, cues, at(t) }. Aufstehen und Hinsetzen kommen aus break.js, dazwischen liegt nur der eigene Teil.
import * as THREE from 'three';
import { POSES, blendPose } from './figure.js';
import { routine } from './tricks.js';
import { breakAt, walk, T, LENGTH, CUES, STRIDE } from './break.js';

const PI = Math.PI, TAU = 2 * PI, clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const near = (a, b) => a + Math.round((b - a) / TAU) * TAU, OUT = [-0.6, 0.06], v = new THREE.Vector3(), g = new THREE.Vector3();
const chain = (t, keys) => { for (let i = keys.length - 1; i >= 0; i--) if (t >= keys[i][0] || i === 0) { const a = keys[i], b = keys[i + 1]; return b ? blendPose(a[1], b[1], ease(t, a[0], b[0])) : a[1]; } };

/** Weg über den Boden. y0: Blickrichtung am Anfang, y1: am Ende (oder null: so ankommen, wie man läuft). */
function route(pts, y0, y1) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), L = c.getLength(), N = 60, yaws = []; let last = y0;
  for (let i = 0; i <= N; i++) { c.getTangentAt(i / N, g); last = near(Math.atan2(g.x, g.z), last); yaws.push(last); }
  const end = y1 === null ? last : near(y1, last), dur = 0.6 + L / 1.05, prog = (t) => ease(t, 0, dur) * 0.55 + clamp(t / dur) * 0.45;
  const cues = []; let n0 = 0; for (let i = 1; i <= 150; i++) { const n = Math.floor((prog((i / 150) * dur) * L) / STRIDE + 0.5); if (n !== n0) cues.push([(i / 150) * dur, 'step', 0.4]); n0 = n; }
  return { dur, end, cues, at(t) {
    const u = prog(t), f = u * N, i = Math.min(N - 1, Math.floor(f)); c.getPointAt(u, v);
    let yaw = mix(yaws[i], yaws[i + 1], f - i); yaw = mix(y0, yaw, ease(t, 0, 0.4)); yaw = mix(yaw, end, ease(t, dur - 0.4, dur));
    return { x: v.x, y: 0, z: v.z, yaw, pose: walk(u * L, ease(t, 0, 0.3) * (1 - ease(t, dur - 0.3, dur)))};
  } };
}
/** Zum Stuhl zurücklaufen und hinsetzen. pts: Weg ohne den Stuhl, yaw: Blickrichtung am Anfang. */
export function leave(pts, yaw) {
  const home = route([...pts, OUT], yaw, null), seat = near(-PI / 2, home.end), D = home.dur, E = D + 0.4, chair = PI / 2;
  return { len: E + LENGTH - T.sit, cues: [...home.cues, ...CUES.filter((c) => c[0] >= T.sit).map(([t, ...c]) => [E + t - T.sit, ...c])], at(t) {
    if (t < D) return { ...home.at(t), chair };
    if (t < E) { const k = (t - D) / 0.4; return { x: OUT[0], y: 0, z: OUT[1], yaw: mix(home.end, seat, ease(k, 0, 1)), chair, pose: walk(k * STRIDE * 2, Math.sin(k * PI) * 0.45) }; }
    return breakAt(t - E + T.sit);
  } };
}
/** Aufstehen, hingehen, etwas tun, zurückgehen, hinsetzen. do(k) liefert die Pose k Sekunden nach der Ankunft. */
function action(name, { path, face, dur, act, cues = [] }) {
  const go = route([OUT, ...path], 1.5 * PI, face), spot = path.at(-1), home = leave([...path].reverse(), go.end);
  const A = T.go, B = A + go.dur, C = B + dur, len = C + home.len, chair = PI / 2;
  return { name, len, from: B,
    cues: [...CUES.filter((c) => c[0] < T.go), ...go.cues.map(([t, ...c]) => [A + t, ...c]), ...cues.map(([t, ...c]) => [B + t, ...c]), ...home.cues.map(([t, ...c]) => [C + t, ...c])].sort((a, b) => a[0] - b[0]),
    at(t) {
      if (t < A) return breakAt(t);
      if (t < B) return { ...go.at(t - A), chair };
      if (t < C) return { x: spot[0], y: 0, z: spot[1], yaw: go.end, chair, ...act(t - B, dur) };
      return home.at(t - C);
    } };
}
const STAND = walk(0, 0);

/* ---------- Am Automaten ---------- */
const PLAY = { ...POSES.stand, hip: [0, 0.6, 0.01], torso: [0.1, 0, 0], head: [0.02, 0, 0], hl: [0.13, 1.045, 0.3], hr: [-0.12, 1.02, 0.31], hlr: [-1.2, 0, 0.1], hrr: [-1.2, 0, -0.1], pl: [0.9, -0.7, -0.2], pr: [-0.9, -0.7, -0.2] };
const WON = { ...POSES.stand, torso: [-0.1, 0, 0], head: [-0.2, 0, 0], hl: [0.32, 1.32, 0.05], hr: [-0.32, 1.32, 0.05], hlr: [PI, 0, 0.3], hrr: [PI, 0, -0.3], pl: [1, -0.2, 0], pr: [-1, -0.2, 0], palm: [1, 1] };
const arcade = action('arcade', { path: [[-0.66, 0.5], [-0.05, 0.86], [0.85, 0.72], [1.45, 0.2], [1.73, -0.274]], face: 2.967, dur: 9,
  cues: [[0.3, 'arcade'], ...Array.from({ length: 13 }, (_, i) => [1 + i * 0.36 + (i % 3) * 0.05, 'blip', 0.35]), [5.95, 'arcade'], [6.05, 'done', 0.6], [7.2, 'blip', 0.35], [7.7, 'blip', 0.35]],
  act(k, dur) {
    const p = { ...PLAY }, j = Math.sin(k * 7.3) + Math.sin(k * 11.9), press = Math.max(0, Math.sin(k * 23)) * (Math.sin(k * 2.1) > -0.3 ? 1 : 0);
    p.hl = [p.hl[0] + j * 0.013, p.hl[1], p.hl[2] + Math.cos(k * 8.7) * 0.012]; p.hr = [p.hr[0] + Math.sin(k * 5) * 0.025, p.hr[1] - press * 0.022, p.hr[2]];
    p.torso = [0.1 + Math.sin(k * 1.7) * 0.03, Math.sin(k * 2.6) * 0.07, Math.sin(k * 1.9) * 0.06]; p.hip = [Math.sin(k * 1.9) * 0.015, 0.6, 0.01]; p.head = [0.03, -Math.sin(k * 2.6) * 0.05, Math.sin(k * 1.9) * 0.05];
    const hop = clamp((k - 6) / 0.9); return { pose: chain(k, [[0, STAND], [0.45, p], [5.75, p], [6.02, WON], [6.75, WON], [7.05, p], [dur - 0.4, p], [dur, STAND]]), y: Math.abs(Math.sin(hop * TAU)) * (hop < 1 ? 0.13 : 0) };
  } });

/* ---------- Liegestütze auf dem Teppich ---------- */
const floor = { ...POSES.stand, leg: [0.238], hl: [0.23, 0.085, 0.36], hr: [-0.23, 0.085, 0.36], hlr: [-1.5, 0, 0], hrr: [-1.5, 0, 0], pl: [1, 0.25, -0.5], pr: [-1, 0.25, -0.5], fl: [0.09, 0.15, -0.43], fr: [-0.09, 0.15, -0.43], flr: [1.05, 0, 0], frr: [1.05, 0, 0], kl: [0.1, -1, 0.2], kr: [-0.1, -1, 0.2] };
const UP = { ...floor, hip: [0, 0.385, 0], torso: [1.2, 0, 0], head: [-0.85, 0, 0] }, LOW = { ...floor, hip: [0, 0.265, 0.0], torso: [1.42, 0, 0], head: [-0.8, 0, 0] };
const DUCK = { ...POSES.stand, hip: [0, 0.4, -0.06], torso: [0.75, 0, 0], head: [-0.4, 0, 0], hl: [0.22, 0.12, 0.36], hr: [-0.22, 0.12, 0.36], hlr: [-1.2, 0, 0], hrr: [-1.2, 0, 0], pl: [1, 0.3, -0.4], pr: [-1, 0.3, -0.4], kl: [0.3, 0.2, 1], kr: [-0.3, 0.2, 1] };
const REPS = 6, REP = 0.95, P0 = 1.15, P1 = P0 + REPS * REP;
const pushups = action('push', { path: [[-0.86, 0.5], [-0.84, 0.88], [-0.54, 1.06]], face: PI / 2 + 0.02, dur: P1 + 1.5,
  cues: [[0.85, 'step', 0.6], [1.0, 'step', 0.6], ...Array.from({ length: REPS }, (_, i) => [P0 + i * REP + REP * 0.45, i === REPS - 1 ? 'strain' : 'pull']), [P1 + 1, 'done', 0.6]],
  act(k, dur) {
    const n = Math.floor((k - P0) / REP), q = (k - P0) / REP - n, d = k > P0 && k < P1 ? (n === REPS - 1 ? ease(q, 0, 0.35) * (1 - ease(q, 0.45, 1)) : ease(q, 0, 0.45) * (1 - ease(q, 0.5, 0.95))) : 0, body = blendPose(UP, LOW, d);
    if (n === REPS - 1) body.torso = [body.torso[0], 0, Math.sin(k * 46) * 0.012 * d];
    return { pose: chain(k, [[0, STAND], [0.5, DUCK], [0.8, DUCK], [P0, body], [P1, body], [P1 + 0.4, DUCK], [P1 + 0.85, STAND], [P1 + 1.1, POSES.proud], [dur - 0.15, STAND]]), long: ease(k, 0.6, P0) * (1 - ease(k, P1, P1 + 0.4)) };
  } });

/* ---------- Herumstehen und in die Kamera schauen ---------- */
// Dabei spielt die Figur mit dem Ball: das Zeichen, dass jetzt ein Klick irgendwohin einen Wurf auslöst
const SHOW = routine(['toss', 'bounce', 'legs', 'bounce', 'behind', 'cross', 'legs', 'spin']), S0 = 2.1;
const look = action('look', { path: [[-0.85, 0.42], [-0.78, 0.98]], face: 0.6, dur: S0 + SHOW.len + 0.5, cues: [[0.7, 'hey'], ...SHOW.cues.map(([t, ...c]) => [S0 + t, ...c])],
  act(k, dur) {
    const q = SHOW.at(k - S0), wave = { ...POSES.wave, head: [-0.13, 0, -0.08], hr: [-0.42 + Math.sin(k * 11) * 0.05, 1.22, 0.12] };
    return { pose: chain(k, [[0, STAND], [0.45, wave], [1.6, wave], [S0, q.pose], [dur - 0.4, q.pose], [dur, STAND]]), facing: k > 0.2 && k < dur - 0.2, eyes: 1, ball: k > S0 - 0.35 && k < dur - 0.3 ? q.ball : null, roll: q.spin };
  } });
look.ready = look.from + S0 - 0.35;

/* ---------- Von allein werfen ---------- */
// Kurz zu uns schauen, ein Trick, dann bei shoot der Wurf mit Stepback aus shoot.js. Jedes Mal ein anderer Trick.
const SOLO = [['legs', 'bounce'], ['behind'], ['spin'], ['cross', 'legs'], ['toss']].map((names) => {
  const R = routine(names), L0 = 1.15, dur = L0 + R.len + 0.5, still = R.at(0), a = action('solo', { path: [[-0.85, 0.42], [-0.6, 0.62]], face: 0.5, dur, cues: [[0.25, 'grab', 0.4], ...R.cues.map(([t, ...c]) => [L0 + t, ...c])],
    act(k) {
      const q = k < L0 ? still : R.at(k - L0), nod = Math.sin(clamp((k - 0.55) / 0.4) * PI) * 0.12, calm = { ...q.pose, head: [q.pose.head[0] + nod, q.pose.head[1], 0.06] };
      return { pose: chain(k, [[0, STAND], [0.4, calm], [L0, q.pose], [dur - 0.4, q.pose], [dur, STAND]]), facing: k > 0.2 && k < dur - 0.2, eyes: 1, ball: k > 0.2 && k < dur - 0.3 ? q.ball : null, roll: q.spin };
    } });
  a.shoot = a.from + L0 + R.len; return a;
});
let turn = 0;
export const solo = () => SOLO[turn++ % SOLO.length];

export const ACTS = { bar: { name: 'bar', len: LENGTH, cues: CUES, at: breakAt }, arcade, push: pushups, look };

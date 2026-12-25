// Die Figur zwischen den Szenen: sie sitzt am Schreibtisch, dreht sich mit dem Stuhl,
// steht auf und läuft aufs Podest. Dafür liegt eine eigene durchsichtige Leinwand über beiden Abschnitten.
import * as THREE from 'three';
import { Stage, loadModel } from './stage.js';
import { Figure, POSES, blendPose } from './figure.js';
import { ACTS } from './idle.js';
import { shootAt, toRoom, SHOOT_END, SHOOT_CUES, RELEASE, AGAIN, AFTER, WATCH } from './shoot.js';
import { paperBall } from './name.js';
import { HOT } from './holo.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
export const span = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/** Hologramm-Fortschritt in Abhängigkeit vom Scrollweg s (in Bildschirmhöhen). */
export const SCAN = [0.7, 2.6];
export const scanAt = (s) => clamp((s - SCAN[0]) / (SCAN[1] - SCAN[0]));
/** Bewegung der Startkarte beim Wegscrollen: Drehung (rad) und Größe. */
export const cardAt = (s, calm) => (calm ? { r: 0, k: 1 } : { r: -0.087 * clamp(s), k: 1 - 0.06 * clamp(s) });

const KEYS = [[0, 'sit'], [0.02, 'sit'], [0.17, 'rest'], [0.27, 'rest'], [0.42, 'rise'], [0.56, 'stepL'], [0.7, 'stepR'], [0.86, 'stand']];
function poseAt(s) {
  for (let i = KEYS.length - 1; i >= 0; i--) if (s >= KEYS[i][0]) {
    const a = KEYS[i], b = KEYS[i + 1]; return b ? blendPose(POSES[a[1]], POSES[b[1]], span(s, a[0], b[0])) : POSES[a[1]];
  }
  return POSES.sit;
}

export async function createActor(el, hero, holo, calm) {
  const st = new Stage(el, { watch: false }), { renderer, scene } = st;
  renderer.autoClear = false; renderer.localClippingEnabled = true;
  const hemi = new THREE.HemisphereLight('#ffffff', '#b9a79c', 2.3), key = new THREE.DirectionalLight('#fff1e6', 1.9), rim = new THREE.DirectionalLight('#ffffff', 0.7);
  scene.add(hemi, key, rim);
  const fig = (st.fig = new Figure()); fig.hologram(HOT); scene.add(fig.root);
  fig.root.traverse((m) => (m.frustumCulled = false));

  // Unsichtbare Kopie des Zimmers: verdeckt die Figur dort, wo Tisch oder Stuhl davor sind
  const hide = new THREE.Scene(), solid = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); let chair;
  (await loadModel('room.glb')).traverse((o) => {
    if (!o.isMesh || !['room_a', 'room_b', 'chair'].includes(o.name)) return;
    const m = new THREE.Mesh(o.geometry, solid); m.frustumCulled = false; if (o.name === 'chair') { chair = new THREE.Group(); m.position.set(0.12, 0, 0.02); chair.position.set(-0.12, 0, -0.02); chair.add(m); hide.add(chair); } else hide.add(m);
  });

  const camA = new THREE.PerspectiveCamera(), camB = new THREE.PerspectiveCamera(), A = new THREE.Matrix4(), M = new THREE.Matrix4(), N = new THREE.Matrix4();
  for (const c of [camA, camB]) c.matrixAutoUpdate = false;
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), s0 = new THREE.Vector3(), e = new THREE.Euler();
  const dirs = [[key, [-3, 4, 4]], [rim, [3, 3, -3]], [hemi, [0, 1, 0]]].map(([l, v]) => [l, new THREE.Vector3(...v)]), d0 = new THREE.Vector3(), d1 = new THREE.Vector3();
  const greet = { ...POSES.sit, torso: [0.02, -0.8, 0], head: [-0.04, -1.25, 0.04], hr: [-0.6, 1.24, 0.02], hrr: [0, -2.2, 2.9], pr: [-1, -0.5, -0.2], hl: [0.1, 0.84, 0.5] };
  let hi = 0, hiT = 0;
  st.wave = () => { if (w > 0.5) hop = 0; else hiT = 2.6; };
  /* Aktionen: act läuft über bt (Sekunden), w blendet sie beim Scrollen schnell aus. Ein Wurf (tt) hält act so lange an. */
  let act = null, bt = 0, w = 0, hop = 9, cue = 0; const pb = new THREE.Vector3(), qb = new THREE.Quaternion(), pw = new THREE.Vector3(), wrap = (a) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
  let tt = -1, base = null, goal = null, letGo = null, thrown = false, again = false, more = false, tcue = 0;
  st.onCue = null; st.resting = () => !!act || tt >= 0;
  /** Startet eine Aktion aus idle.js: 'look', 'bar', 'arcade' oder 'push'. */
  st.start = (name) => { if (act || tt >= 0 || st.s > 0.01 || hiT > 0) return false; act = ACTS[name]; bt = 0; w = 1; cue = 0; return true; };
  st.seek = (name, x) => { st.start(name); bt = x; while (cue < act.cues.length && act.cues[cue][0] <= x) cue++; };
  /** Schaut die Figur gerade im Stehen in die Kamera? Dann wirft jeder Klick. */
  st.facing = () => w >= 1 && (tt >= 0 ? !!base.facing : !!act?.at(bt).facing);
  /** Papierkugel werfen. release bekommt den Ort, an dem sie die Hände verlässt. Während eines Wurfs folgt gleich der nächste. */
  const held = paperBall(); held.visible = false; fig.root.add(held);
  st.shoot = (to, release) => {
    if (st.s > 0.01 || (act && w < 1)) return false; if (tt >= 0) { if (tt < WATCH) more = true; return true; }
    if (act) {
      const now = act.at(bt); if (!now.free) return false;
      if (act.hold !== null && bt > act.hold && bt < act.until) { bt = act.hold; cue = act.cues.findIndex((c) => c[0] > bt); }
      base = { ...act.at(bt), x: now.x, z: now.z, yaw: now.yaw, start: now };
    } else base = { x: -0.12, z: -0.02, yaw: Math.PI, chair: 0, pose: POSES.sit, seat: true, start: { pose: hi > 0.01 ? blendPose(POSES.sit, greet, hi) : POSES.sit } };
    goal = to; letGo = release; hiT = 0; hi = 0; tt = 0; w = 1; tcue = 0; again = more = thrown = false; return true;
  };
  st.s = 0; st.pop = 0; st.type = 1;

  st.update = (t, dt) => {
    const s = st.s, swivel = span(s, 0.03, 0.3), go = span(s, 0.24, 0.84);
    hiT = s > 0.05 ? 0 : Math.max(0, hiT - dt); hi += ((hiT > 0 ? 1 : 0) - hi) * Math.min(1, dt * 7);
    /* Pose */
    let br = null; hop += dt;
    if (act || tt >= 0) {
      if (s > 0.012) w = Math.max(0, w - dt / 0.42); else if (w >= 1) { if (tt >= 0) tt += dt; else bt += dt; }
      if (more && tt >= AFTER && tt < WATCH) { more = thrown = false; again = true; tt = AGAIN; tcue = 0; }
      const ring = (list, n, t) => { while (n < list.length && list[n][0] <= t) { if (w >= 1) st.onCue?.(list[n][1], list[n][2]); n++; } return n; };
      if (tt >= 0) tcue = ring(SHOOT_CUES, tcue, tt); else cue = ring(act.cues, cue, bt);
      if (tt >= RELEASE && !thrown && w >= 1) { thrown = true; const r = shootAt(RELEASE - 1e-4, goal, base, again); letGo(toRoom(r.ball, r)); }
      if (tt >= SHOOT_END) tt = -1; if (act && bt >= act.len) act = null; if (w <= 0) { act = null; tt = -1; }
      br = tt >= 0 ? shootAt(tt, goal, base, again) : act ? act.at(bt) : null; if (!br) w = 0;
    }
    held.visible = !!br?.ball; if (held.visible) { held.position.set(...br.ball); held.scale.setScalar(Math.max(0.001, (br.grow ?? 1) * w)); }
    const out = br ? w * w * (3 - 2 * w) : 0;
    fig.pose = hi > 0.002 ? blendPose(poseAt(s), greet, hi) : poseAt(s);
    st.type = (1 - span(s, 0.005, 0.05)) * (1 - hi) * (br ? 0 : 1); hero.busy = st.type; fig.offset.type = st.type; fig.offset.wave = hi;
    if (br) fig.pose = blendPose(fig.pose, br.pose, out);
    const free = span(s, 0.5, 0.95);
    fig.look.x = mix(-st.sway.x * 0.35 * (1 - hi), st.sway.x * 0.45, free); fig.look.y = mix(st.sway.y * 0.14 * (1 - hi), st.sway.y * 0.2, free);
    /* Stuhl */
    const turn = -swivel * 1.72, yaw = Math.PI + turn - span(s, 0.3, 0.8) * 0.9;
    hero.chair.rotation.y = turn - span(s, 0.36, 0.62) * 0.55 + Math.sin(clamp((s - 0.4) / 0.5) * 9.4) * 0.14 * (1 - clamp((s - 0.4) / 0.5));
    if (br) hero.chair.rotation.y = mix(hero.chair.rotation.y, wrap(br.chair), out);
    if (chair) chair.rotation.y = hero.chair.rotation.y;
    /* Von der einen Kamera zur anderen */
    const hc = hero.camera, gc = holo.camera; hc.updateMatrixWorld(); gc.updateMatrixWorld();
    const HH = hero.h, W = st.w, H = st.h, { r, k } = cardAt(s, calm), c = Math.cos(r) * k, z = Math.sin(r) * k;
    // Karte als Matrix im Bildraum: Punkt (x,y) in Pixeln um die Mitte der Unterkante gedreht, verkleinert, hochgeschoben
    const bx = 0, by = (-HH / 2) + 0; // relativ zur Kartenmitte, y nach oben
    const tx = bx - (c * bx + z * by), ty = by - (-z * bx + c * by) + s * H + (H - HH) / 2;
    A.set(c, z * (HH / W), 0, (tx * 2) / W, (-z * W) / H, (c * HH) / H, 0, (ty * 2) / H, 0, 0, 1, 0, 0, 0, 0, 1);
    camA.projectionMatrix.multiplyMatrices(A, hc.projectionMatrix); camA.matrix.copy(hc.matrixWorld); camA.matrixWorldNeedsUpdate = true;
    M.makeRotationY(yaw).setPosition(-0.12, 0, -0.02).premultiply(hc.matrixWorldInverse).decompose(p0, q0, s0);
    const g = holo.standAt; N.makeRotationFromEuler(e.set(0, holo.yaw(s), 0)).setPosition(g.x, g.y, g.z).premultiply(gc.matrixWorldInverse).decompose(p1, q1, s0);
    fig.root.position.lerpVectors(p0, p1, go); fig.root.position.y -= Math.sin(go * Math.PI) * 0.17; fig.root.quaternion.slerpQuaternions(q0, q1, go);
    if (br) {
      M.makeRotationY(br.yaw).setPosition(br.x, br.y, br.z).premultiply(hc.matrixWorldInverse).decompose(pb, qb, s0);
      fig.root.position.lerp(pb, out); fig.root.position.y += Math.sin(out * Math.PI) * 0.22; fig.root.quaternion.slerp(qb, out);
      pw.set(mix(-0.12, br.x, out), 0, mix(-0.02, br.z, out)); const q = 1 - out * (br.eyes ? 0.35 : 0.8); fig.look.x *= q; fig.look.y *= q;
      hero.blob.position.set(pw.x, 0.045, pw.z); const lift = br.pose.hip[1] - 0.6 + br.y, flat = br.long || 0; hero.blob.position.x += flat * 0.3; hero.blob.material.uniforms.o.value = out * 0.62 * Math.min(1, Math.hypot(br.x + 0.12, br.z + 0.02) / 0.4) * (1 - Math.min(0.6, Math.max(0, lift) * 0.8)); hero.blob.scale.set(1 + Math.max(0, lift) * 0.5 + flat * 1.3, 1 + Math.max(0, lift) * 0.5, 1);
      hero.body.min.set(br.x - 0.32, Math.max(0, lift), br.z - 0.3); hero.body.max.set(br.x + 0.32, 1.72 + Math.max(0, lift), br.z + 0.3);
    } else if (hero.blob.material.uniforms.o.value) { hero.blob.material.uniforms.o.value = 0; hero.body.min.set(-0.42, 0.45, -0.4); hero.body.max.set(0.18, 1.72, 0.3); }
    fig.root.scale.setScalar(Math.max(0.0001, st.pop)); if (hop < 0.6) { const h = Math.sin(hop * 21) * Math.exp(-hop * 6); fig.root.scale.y *= 1 + h * 0.1; }
    // Die Hologramm-Bühne kann auf dem Handy niedriger sein als der Bildschirm
    const q = holo.h / H; A.set(1, 0, 0, 0, 0, q, 0, 1 - q, 0, 0, 1, 0, 0, 0, 0, 1).multiply(gc.projectionMatrix);
    for (let i = 0; i < 16; i++) camB.projectionMatrix.elements[i] = mix(camA.projectionMatrix.elements[i], A.elements[i], go);
    for (const [l, v] of dirs) { d0.copy(v).transformDirection(hc.matrixWorldInverse); d1.copy(v).transformDirection(gc.matrixWorldInverse); l.position.copy(d0.lerp(d1, go)); }
    fig.tick(t, dt); fig.scan(scanAt(s), t);
  };
  st.draw = () => {
    renderer.clear(); if (st.s < 0.21) renderer.render(hide, camA); renderer.render(scene, camB);
  };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

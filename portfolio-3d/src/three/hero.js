import * as THREE from 'three';
import { createNotes } from './notes.js';
import { createName } from './name.js';
import { createStudio, CX } from './studio.js';
import { createLounge, LX } from './lounge.js';
import { createVisitor } from './visitor.js';
import { Stage, GROUPS, loadModel, loadTexture, propMaterial, propUniforms, pick, screen } from './stage.js';

const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...o });

const LINES = (() => { let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); const C = ['#ff5a52', '#efe6da', '#9a9290', '#efe6da', '#ffb3a6'];
  return Array.from({ length: 40 }, (_, i) => ({ ind: [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0][i % 11], parts: i % 11 === 10 ? [] : Array.from({ length: 1 + Math.floor(r() * 4) }, () => [2 + Math.floor(r() * 9), C[Math.floor(r() * 5)]]) })); })();

function code(g, w, h, f) {
  g.fillStyle = '#1c1b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a282c'; g.fillRect(0, 0, w, 40); g.fillRect(0, 0, 150, h);
  ['#e5322d', '#efe6da', '#6e6866'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26 + i * 24, 20, 7, 0, 7); g.fill(); });
  for (let i = 0; i < 9; i++) { g.fillStyle = i === 2 ? '#e5322d' : '#5a5557'; g.beginPath(); g.roundRect(22 + (i % 3 ? 14 : 0), 66 + i * 32, 60 + ((i * 37) % 40), 9, 5); g.fill(); }
  const chars = Math.floor(f * 1.6), rows = 17; let row = 0, left = chars % 9000;
  const len = (l) => l.parts.reduce((a, p) => a + p[0] + 1, 2); let k = 0;
  while (left > len(LINES[k % 40])) { left -= len(LINES[k % 40]); k++; }
  for (let i = Math.max(0, k - rows + 1); i <= k; i++, row++) {
    const l = LINES[i % 40]; let x = 190 + l.ind * 30, budget = i === k ? left : 99; const y = 66 + row * 29;
    g.fillStyle = '#57525a'; g.fillRect(166, y, 8, 9);
    for (const [n, c] of l.parts) { const m = Math.min(n, budget); if (m <= 0) break; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, m * 13, 11, 5); g.fill(); x += m * 13 + 12; budget -= n + 1; }
    if (i === k && f % 10 < 6) { g.fillStyle = '#efe6da'; g.fillRect(x, y - 5, 4, 21); }
  }
}
/** Der gebogene Ultrawide: links Code, in der Mitte ein drehendes 3D-Objekt, rechts Terminal und Auslastung. */
const RING = (() => { const p = [], e = [], A = 22, B = 9; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = (i / A) * 6.2832, b = (j / B) * 6.2832; p.push([(1 + 0.42 * Math.cos(b)) * Math.cos(a), 0.42 * Math.sin(b), (1 + 0.42 * Math.cos(b)) * Math.sin(a)]); e.push([i * B + j, ((i + 1) % A) * B + j], [i * B + j, i * B + ((j + 1) % B)]); } return { p, e }; })();
function ultra(g, w, h, f) {
  const t = f / 14; g.fillStyle = '#131215'; g.fillRect(0, 0, w, h);
  g.save(); g.beginPath(); g.rect(0, 0, 860, h); g.clip(); code(g, 860, h, f); g.restore();
  g.save(); g.translate(872, 0); g.beginPath(); g.rect(0, 0, 640, h); g.clip(); g.fillStyle = '#d92823'; g.fillRect(0, 0, 640, h);
  g.fillStyle = '#0002'; g.fillRect(0, 0, 640, 40); const a = t * 0.5, c = Math.cos(a), s = Math.sin(a), q = 0.75 + Math.sin(t * 0.3) * 0.2, cq = Math.cos(q), sq = Math.sin(q);
  const P = RING.p.map(([x, y, z]) => { const X = x * c - z * s, Z = x * s + z * c, Y = y * cq - Z * sq, D = y * sq + Z * cq, k = 520 / (4 - D); return [320 + X * k, h / 2 + 18 + Y * k]; });
  g.strokeStyle = '#ffe9e4'; g.lineWidth = 2.5; g.beginPath(); for (const [m, n] of RING.e) { g.moveTo(...P[m]); g.lineTo(...P[n]); } g.stroke(); g.restore();
  g.save(); g.translate(1524, 0); const W = w - 1524; g.fillStyle = '#1c1b1e'; g.fillRect(0, 0, W, h); g.fillStyle = '#2a282c'; g.fillRect(0, 0, W, 40);
  for (let i = 0; i < 9; i++) { const k = Math.floor(t * 0.8) + i, n = 90 + ((k * 73) % 260); g.fillStyle = k % 4 === 0 ? '#e5322d' : '#8b8481'; g.fillRect(26, 66 + i * 25, 10, 10); g.fillStyle = k % 4 === 0 ? '#ffb3a6' : '#cfc7bd'; g.beginPath(); g.roundRect(48, 66 + i * 25, n, 10, 5); g.fill(); }
  for (let i = 0; i < 16; i++) { const v = 40 + 90 * Math.abs(Math.sin(i * 0.7 + t * 0.9) * Math.sin(i * 1.9 + t * 0.5)); g.fillStyle = i % 5 === 2 ? '#e5322d' : '#efe6da'; g.beginPath(); g.roundRect(26 + i * ((W - 52) / 16), h - 34 - v, (W - 52) / 16 - 9, v, 5); g.fill(); }
  g.restore();
}
function design(g, w, h, f) {
  g.fillStyle = '#e9e4df'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1c1e'; g.beginPath(); g.roundRect(26, 26, 90, 14, 7); g.fill();
  g.fillStyle = '#e5322d'; g.beginPath(); g.roundRect(w - 96, 22, 70, 22, 11); g.fill();
  const t = f / 12; g.strokeStyle = '#1d1c1e'; g.lineWidth = 13; g.lineCap = 'round'; const n = 90, p = (t * 0.35) % 1.4;
  g.beginPath(); for (let i = 0; i <= n * Math.min(1, p); i++) { const a = (i / n) * Math.PI * 2; const x = w / 2 + Math.sin(a) * 120, y = h / 2 + 24 + Math.sin(a * 2) * 62; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#e5322d'; const a = Math.min(1, p) * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.sin(a) * 120, h / 2 + 24 + Math.sin(a * 2) * 62, 14, 0, 7); g.fill();
}
let dark = false; // aus, sobald die Projektseite auf dem Bildschirm läuft
function arcade(g, w, h, f) {
  if (dark) { g.fillStyle = '#0b0a0b'; return g.fillRect(0, 0, w, h); }
  g.fillStyle = '#141214'; g.fillRect(0, 0, w, h); const t = f / 12, px = 10, B = ['00100100', '00011000', '01111110', '11011011', '11111111', '01000010'];
  const sx = Math.round(Math.sin(t * 0.9) * 5) * px;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { if ((Math.floor(t * 0.7) * 5 + 3) % 17 === r * 4 + c) continue; g.fillStyle = ['#e5322d', '#efe6da', '#ff8a78'][r]; B.forEach((b, y) => [...b].forEach((q, x) => q === '1' && g.fillRect(56 + c * 104 + sx + x * 8, 50 + r * 72 + y * 8 + (f % 12 < 6 ? 0 : 4), 8, 8))); }
  const x = w / 2 + Math.round(Math.sin(t * 1.4) * 14) * px; g.fillStyle = '#efe6da'; g.fillRect(x - 30, h - 44, 60, 14); g.fillRect(x - 8, h - 58, 16, 14);
  const y = h - 60 - ((t * 260) % 320); g.fillStyle = '#e5322d'; g.fillRect(x - 3, y, 6, 20);
}
function marquee(g, w, h) {
  g.fillStyle = '#efe6da'; g.fillRect(0, 0, w, h); g.fillStyle = '#e5322d'; g.fillRect(0, h - 18, w, 18); g.fillRect(0, 0, w, 8);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.fillStyle = i ? '#1d1c1e' : '#e5322d'; g.beginPath(); g.roundRect(w / 2 + s * (150 + i * 42) - 13, h / 2 - 19, 26, 26, 6); g.fill(); }
}
/**
 * Verbiegt nur den Automaten samt Raspberry Pi: Auf hohen Bildschirmen (Handy) wächst er beim Heranfahren in die Höhe,
 * damit die Projektseite Platz hat. Das Bedienfeld klappt etwas nach unten, sonst stünde der Joystick vor dem Bild,
 * und beim Scrollen kippt er mit.
 */
const CAB = GROUPS.indexOf('arcade'), KNOB = new THREE.Vector3(1.668, 0.955, -0.671);
const flex = {
  decl: 'uniform vec3 uMid, uUp, uOut, uKnob; uniform vec2 uLean; uniform float uTall, uHigh, uSink;',
  code: `if(abs(_grp-${CAB}.)<.5||abs(_grp-${GROUPS.indexOf('pi')}.)<.5){
    float top=step(.012,transformed.y-uKnob.y)*step(distance(transformed.xz,uKnob.xz),.075)*step(transformed.y,uKnob.y+.16);
    transformed.xz+=uLean*top*(transformed.y-uKnob.y);
    vec3 rel=transformed-uMid; transformed-=uUp*uSink*max(0.,dot(rel,uOut))*step(dot(rel,uUp),0.);
    transformed+=uUp*uTall*clamp(dot(rel,uUp)/uHigh+.5,0.,1.)*step(-.5*uHigh,dot(rel,uUp)-max(0.,dot(rel,uOut)-.05)*2.); }`,
};
/** Mitte, Achsen und Maße eines ebenen Bildschirms. */
function plane(geo) {
  const p = geo.attributes.position, v = Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i)), I = geo.index?.array || [0, 1, 2];
  const n = new THREE.Vector3().subVectors(v[I[1]], v[I[0]]).cross(new THREE.Vector3().subVectors(v[I[2]], v[I[0]])).normalize(); if (n.z < 0) n.negate();
  const right = new THREE.Vector3(0, 1, 0).cross(n).normalize(), up = new THREE.Vector3().crossVectors(n, right), size = (a) => { const d = v.map((q) => q.dot(a)); return Math.max(...d) - Math.min(...d); };
  return { mid: new THREE.Box3().setFromPoints(v).getCenter(new THREE.Vector3()), n, up, w: size(right), h: size(up) };
}
/** Pi-hole-Zeichen als ausgeschnittenes Schild vorne auf dem Automaten. */
async function sign(U, grp, piv, bend) {
  const img = new Image(); img.src = import.meta.env.BASE_URL + 'projects/pi-hole-ad-block.webp'; await img.decode();
  const H = 512, r = 20, ih = H - 2 * r - 8, iw = (ih * img.naturalWidth) / img.naturalHeight, W = Math.round(iw + 2 * r + 8), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const a = mk(), b = mk(), ga = a.getContext('2d'), gb = b.getContext('2d'), x = (W - iw) / 2, y = (H - ih) / 2;
  for (let i = 0; i < 40; i++) { const k = (i / 40) * 6.2832; ga.drawImage(img, x + Math.cos(k) * r, y + Math.sin(k) * r, iw, ih); }
  ga.globalCompositeOperation = 'source-over'; ga.fillStyle = '#000'; ga.beginPath(); ga.arc(W / 2, y + ih * 0.66, iw * 0.2, 0, 7); ga.fill(); ga.globalCompositeOperation = 'source-in';
  gb.fillStyle = '#b9aea2'; ga.fillStyle = '#f7f1ea'; ga.fillRect(0, 0, W, H); gb.drawImage(a, 0, 0); gb.globalCompositeOperation = 'source-in'; gb.fillRect(0, 0, W, H);
  ga.globalCompositeOperation = 'source-over'; ga.drawImage(img, x, y, iw, ih);
  const h = 0.36, w = (h * W) / H, at = new THREE.Matrix4().makeRotationY(-Math.PI / 18).setPosition(1.8, 1.665, -0.53);
  // Mehrere Lagen hintereinander ergeben die Dicke
  return [b, b, b, b, a].map((c, i) => {
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const geo = new THREE.PlaneGeometry(w, h).translate(0, 0, (i - 4) * 0.006).applyMatrix4(at);
    geo.setAttribute('_grp', new THREE.Float32BufferAttribute(Array(4).fill(grp), 1)); geo.setAttribute('_piv', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => piv.toArray()), 3));
    const m = new THREE.Mesh(geo, propMaterial(t, U, { alphaTest: 0.5 }, bend)); m.frustumCulled = false; return m;
  });
}

export async function createHero(el, progress) {
  const st = new Stage(el, { fov: 27 });
  const names = ['room_a.webp', 'room_b.webp', 'chair.webp', 'floor.webp', 'wall.webp'];
  let done = 0; const tick = (p) => p.then((x) => (progress(++done / (names.length + 1)), x));
  const [src, ...tex] = await Promise.all([tick(loadModel('room.glb')), ...names.map((n) => tick(loadTexture(n)))]);
  const T = Object.fromEntries(names.map((n, i) => [n.split('.')[0], tex[i]])), U = (st.U = Object.assign(propUniforms(), { uMid: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uOut: { value: new THREE.Vector3(0, 0, 1) }, uKnob: { value: KNOB }, uSink: { value: 0 }, uLean: { value: new THREE.Vector2() }, uTall: { value: 0 }, uHigh: { value: 1 } })), shade = [], solid = [];
  const screens = { mon_screen: screen(2048, 580, ultra, 14), lap_screen: screen(512, 330, design), arc_screen: screen(520, 400, arcade, 12), arc_marquee: screen(580, 130, marquee, 0.01) };
  // Der Stuhl steht in einer eigenen Gruppe, damit er sich mit der Figur drehen kann
  st.chair = new THREE.Group(); st.chair.position.set(-0.12, 0, -0.02);
  for (const m of [...src.children]) {
    if (!m.isMesh) continue; const n = m.name, c = new THREE.Mesh(m.geometry);
    if (n === 'floor' || n === 'wall') { c.material = flat(T[n], { transparent: true, depthWrite: false }); c.renderOrder = -1; shade.push(c.material); st.scene.add(c); continue; }
    c.material = propMaterial(screens[n] ? screens[n].tex : T[n], U, {}, flex); if (n === 'arc_screen') { const a = (st.arc = plane(m.geometry)); U.uMid.value.copy(a.mid); U.uUp.value.copy(a.up); U.uOut.value.copy(a.n); U.uHigh.value = a.h; } c.frustumCulled = false; solid.push(c);
    if (n === 'chair') { c.position.set(0.12, 0, 0.02); st.chair.add(c); } else st.scene.add(c);
  }
  st.scene.add(st.chair);
  await sign(U, CAB, src.userData.piv[CAB], flex).then((l) => { st.scene.add(...l); solid.push(...l); }, (e) => console.warn('Schild fehlt', e));
  // Post-it-Wand über dem Schreibtisch
  const notes = await createNotes(U, GROUPS.indexOf('notes')); st.scene.add(notes.shade, notes.paper); solid.push(notes.paper); const spot = new THREE.Vector3();
  // Dose auf dem Schreibtisch, eigenes kleines Modell
  const can = await Promise.all([loadModel('can.glb'), loadTexture('can.webp')]).catch((e) => console.warn('Dose fehlt', e));
  if (can) { const m = new THREE.Mesh(can[0].getObjectByName('can').geometry, propMaterial(can[1], U)); m.frustumCulled = false; st.scene.add(m); solid.push(m); }
  // Weicher Schatten unter der Figur, wenn sie durchs Zimmer läuft
  const blob = (st.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.12,.06,.05,o*pow(max(0.,1.-d),1.6));}' })));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.045; blob.renderOrder = 2; st.scene.add(blob);

  if (can) { const c = (st.canShade = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), blob.material.clone())); c.rotation.x = -Math.PI / 2; c.position.set(0.575, 0.7765, -0.892); c.renderOrder = 1; st.scene.add(c); }

  const cam = st.camera, base = new THREE.Vector3(3.3, 3.05, 6.1), look = new THREE.Vector3(), base2 = new THREE.Vector3(2, 2.95, 7.4), look2 = new THREE.Vector3(0.05, 0.98, -0.6), wing = () => (st.side === 'lounge' ? LX : CX), eye = new THREE.Vector3(), to = new THREE.Vector3(), off = [[0, 0], [0, 0], [0, 0]];
  // z: 0 im Zimmer, 1 vor dem Bildschirm des Automaten. visit ist wahr, solange jemand dort ist
  st.z = 0; st.visit = false; const near = { fov: 18, w: 0, h: 0, y: 0, d: 1, tall: 0 }; let awake = 0, shove = 0, tilt = 0;
  st.frame = (w, h) => {
    const a = w / h, mobile = w < 821 && h > w;
    cam.fov = mobile ? 34 : 27; st.dist = mobile ? Math.max(1, 0.98 / a) * 1.12 : Math.max(1, 1.62 / a) * 1.12;
    // Bildausschnitt verschieben statt Kamera drehen: so bleibt links Platz für den Namen
    off[0] = mobile ? [0, -h * 0.15] : [-st.cw * 0.17, -h * 0.035]; off[1] = mobile ? [-w * 0.05, h * 0.02] : [0, h * 0.105]; off[2] = mobile ? [0, -h * 0.02] : [0, h * 0.045]; // Wohnzimmer: mehr Boden vor dem Teppich, dort liegt der Ball
    st.dist2 = mobile ? Math.max(1, 0.77 / a) : Math.max(1, 1.8 / a); cam.setViewOffset(w, h, ...off[0], w, h);
    st.mobile = mobile; st.pad = (w - st.cw) / 2 + Math.min(Math.max(20, st.cw * 0.06), h * 0.15);
    look.set(mobile ? 0.2 : 0.42, mobile ? 0.95 : 1.12, -0.5);
    // Besuch am Automaten: Der Bildschirm füllt das Fenster so weit, dass darunter das Bedienfeld zu sehen bleibt
    const A = st.arc, full = h * (h > w ? 0.77 : 0.73), W = Math.min(w * 0.94, (full * A.w) / A.h), per = W / A.w, H = Math.min(full, per * (A.h + 1)); near.tall = Math.max(0, H / per - A.h);
    near.w = W; near.h = H; near.y = H / 2 + Math.min(h * 0.05, 56); near.d = h / (2 * Math.tan((near.fov * Math.PI) / 360) * per); awake = 3; st.onFrame?.();
  };
  /** Wo der Bildschirm des Automaten im Fenster liegt, wenn die Kamera davor steht. */
  st.tube = () => ({ x: (st.w - near.w) / 2, y: near.y - near.h / 2, w: near.w, h: near.h, zoom: st.w < 821 ? 1 : Math.min(1, Math.max(0.8, near.w / 1040)) });
  /** Joystick kippt mit dem Scrollen. */
  st.push = (d) => { shove = Math.max(-1, Math.min(1, d / 45)); awake = 3; };
  /** Kamera ausrichten. e: 0 im Zimmer, 1 im Nachbarraum (st.side), dazwischen im Bogen hinüber. */
  let shown = 0, lift = 0, was = 0, close = 0;
  const aim = (x, y, e = 0) => {
    cam.position.copy(base).sub(look).multiplyScalar(st.dist).add(look); to.copy(look);
    if (e > 0) { const up = Math.sin(e * Math.PI), X = wing(); eye.copy(base2).sub(look2).multiplyScalar(st.dist2 * (X === LX ? (st.mobile ? 1.5 : 1) : st.mobile ? 1.46 : 1.2)).add(look2); eye.x += X; cam.position.lerp(eye, e); cam.position.z += up * 1.1; eye.copy(look2).x += X + (st.mobile && X === LX ? 0.02 : 0); to.lerp(eye, e); to.x += up * (st.k > st.kWas ? 0.84 : -0.84) * Math.sign(X); }
    cam.position.x += x; cam.position.y += y;
    const z = st.z, A = st.arc; if (z > 0) { eye.copy(A.mid).addScaledVector(A.up, near.tall / 2); to.lerp(eye, Math.min(1, z * 1.25)); cam.position.lerp(eye.addScaledVector(A.n, near.d), z); }
    cam.lookAt(to);
    if ((e !== shown || lift !== was || z !== close) && cam.view) { shown = e; was = lift; close = z; const o = off[st.side === 'lounge' ? 2 : 1]; cam.view.offsetX = off[0][0] + (o[0] - off[0][0]) * e; cam.view.offsetY = off[0][1] + (o[1] - off[0][1]) * e - lift * st.h * 0.15; cam.fov = (st.mobile ? 34 : 27) * (1 - z) + near.fov * z; cam.view.offsetX *= 1 - z; cam.view.offsetY += (st.h / 2 - near.y - cam.view.offsetY) * z; cam.updateProjectionMatrix(); }
  };
  /** Bodenpunkt unter einer Stelle des Bildes (-1..1). */
  const onFloor = (x, y) => { const p = new THREE.Vector3(x, y, 0.5).unproject(cam).sub(cam.position); return p.multiplyScalar(-cam.position.y / p.y).add(cam.position); };
  /* Name laden und passend zum Bildausschnitt aufstellen */
  const placeName = () => { if (!st.w) return; lift = 0; aim(0, 0, 0); shown = 0; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); st.name?.place(cam, st.w, st.pad, st.mobile);
    if (st.studio) { const g = st.studio.go; g.size = st.mobile ? 1.05 : 1;
      g.group.position.copy(st.mobile ? onFloor(-0.52, -0.6) : onFloor(((st.pad + st.cw * 0.185) / st.w) * 2 - 1, -0.38));
      if (st.lounge) { const r = st.lounge.go; r.size = g.size; r.group.position.copy(st.mobile ? onFloor(0.5, -0.6) : onFloor((0.72 * st.cw) / st.w, -0.83)); }
      const was = st.side; st.side = 'studio'; aim(0, 0, 1); cam.updateMatrixWorld(); const b = st.studio.home; b.size = st.mobile ? 1.15 : 0.78; b.group.position.copy(st.mobile ? onFloor(0.42, -0.7) : onFloor((0.8 * st.cw) / st.w, -0.5)); b.group.position.x -= CX;
      if (st.lounge) { st.side = 'lounge'; shown = 0; aim(0, 0, 1); cam.updateMatrixWorld(); const l = st.lounge.home; l.size = b.size; l.group.position.copy(st.mobile ? onFloor(-0.4, -0.59) : onFloor((-0.8 * st.cw) / st.w, -0.8)); l.group.position.x -= LX; }
      st.side = was; shown = -1; aim(0, 0, st.side ? over() : 0); } };
  st.setName = async (kind) => { const n = await createName(kind, st.scene); st.name?.dispose(); st.name = n; n.onPop = () => st.onPop?.(); st.resize(); return n; };
  /* Nachbarräume: werden nachgeladen. side sagt, welcher dran ist, k führt die Kamera hinüber (0..1), beim Scrollen geht es von allein zurück */
  st.k = 0; st.kWas = 0; st.s = 0; st.side = null; let room = true;
  st.openStudio = async () => { st.studio = await createStudio(st.scene); st.resize(); return st.studio; };
  /** Jonas selbst kommt in die Nachbarräume nach. */
  st.openVisitor = async () => { const v = createVisitor(st.scene, { studio: CX, lounge: LX }); await st.renderer.compileAsync(st.scene, cam).catch(() => {}); st.visitor = v; return v; };
  st.openLounge = async (calm) => { st.lounge = await createLounge(st.scene, calm); st.resize(); return st.lounge; };
  const over = () => { const x = Math.min(1, Math.max(0, (st.s - 0.02) / 0.26)); return st.k * (1 - x * x * (3 - 2 * x)); };
  /** Ganz drüben wird das Zimmer nicht mehr gezeichnet. */
  const showRoom = (v) => { if (v === room) return; room = v; for (const o of st.scene.children) if (o !== st.studio?.root && o !== st.lounge?.root && !st.visitor?.owns(o)) o.visible = v; };
  /* Aufbau und Reaktionen */
  const END = GROUPS.length * 0.075 + 0.75; let wait = 4, seen = -1, glow = 0, typed = 34;
  st.play = false; st.busy = 1; st.onPop = null;
  st.skip = () => { U.uIn.value = END; st.name?.skip(); };
  st.hit = (g) => { U.uHit.value = 0; if (g === GROUPS.indexOf('notes')) { U.uHot.value = -9; notes.hit(spot); } else U.uHot.value = g; };
  const sit = st.body = new THREE.Box3(new THREE.Vector3(-0.42, 0.45, -0.4), new THREE.Vector3(0.18, 1.72, 0.3)), tmp = new THREE.Vector3();
  const ar = new THREE.Raycaster(), pickArrow = (r, x, y) => { if (!r?.go.group.visible) return false; ar.setFromCamera({ x, y: -y }, cam); return !!ar.intersectObject(r.go.mesh)[0]; };
  /** Name des Gegenstands unter dem Zeiger, 'figure' für die Figur oder null. */
  st.at = (x, y) => { if (st.k > 0) { if (st.k < 0.97 || !st[st.side]) return null; ar.setFromCamera({ x, y: -y }, cam); const h = st[st.side].at(st, x, y); return h !== 'home' && h !== 'l:ball' && st.visitor?.at(ar.ray) ? 'visitor' : h; } if (pickArrow(st.studio, x, y)) return 'arrow'; if (pickArrow(st.lounge, x, y)) return 'go'; const l = st.name ? pick(st, [st.name.mesh], x, y).g : -1; if (l === 1) return 'hoop'; if (l >= 0) return 'letter' + l; if (st.name && pick(st, [st.name.bin], x, y).g >= 0) return 'bin'; const h = pick(st, solid, x, y); if (GROUPS[h.g] === 'notes') h.ray.at(h.d, spot); const f = h.ray.intersectBox(sit, tmp); if (f && f.distanceTo(cam.position) < h.d + 0.1) return 'figure'; return GROUPS[h.g] || null; };
  /** Wie weit ist ein Gegenstand aufgeploppt (0..1)? */
  st.grown = (n) => { const x = Math.min(1, Math.max(0, (U.uIn.value - GROUPS.indexOf(n) * 0.075) / 0.75)) - 1; return 1 + 2.9 * x ** 3 + 1.9 * x * x; };
  st.update = (t, dt) => {
    if (st.play && U.uIn.value < END) { U.uIn.value = Math.min(END, U.uIn.value + dt * 0.95); const n = Math.floor((U.uIn.value - 0.1) / 0.075); if (n > seen && n < GROUPS.length) { seen = n; st.onPop?.(n); } }
    const e = over(); showRoom(e < 0.999); if (st.canShade) st.canShade.material.uniforms.o.value = 1.5 * Math.min(1, Math.max(0, (U.uIn.value - END + 0.4) / 0.4));
    for (const n of ['studio', 'lounge']) st[n]?.update(t, dt, st.side === n ? e : 0, U.uIn.value >= END && st.k === 0);
    st.visitor?.update(t, dt, e > 0.97 ? st.side : null, st[st.side], cam, st.side === 'lounge' ? st.lounge?.shade || 0 : 0, e > 0.35 ? st.side : null);
    const g = st.lounge?.glow || 0; if (g || glow) { glow = g; st.renderer.setClearColor(st.lounge.clear, g); }
    U.uHit.value += dt; notes.update(dt); U.uTime.value = t; for (const m of shade) m.opacity = Math.min(1, Math.max(0, (U.uIn.value - 0.5) / 1.3));
    const want = st.name && !st.mobile ? st.name.over() : 0; lift = Math.abs(want - lift) < 0.002 ? want : lift + (want - lift) * Math.min(1, dt * 4.5);
    if (st.z > 0 || tilt) {
      tilt += (shove - tilt) * Math.min(1, dt * 14); shove *= Math.exp(-dt * 7); if (Math.abs(tilt) + Math.abs(shove) < 0.004) tilt = shove = 0; else awake = 3;
      U.uLean.value.set(st.arc.n.x, st.arc.n.z).multiplyScalar(tilt * 0.9);
    }
    U.uTall.value = near.tall * st.z; U.uSink.value = 0.3 * st.z ** 3; dark = st.visit && st.z > 0.55; if (st.visit && st.z === 1) awake--; else awake = 3;
    aim(st.sway.x * 0.28 * (1 - st.z), -st.sway.y * 0.16 * (1 - st.z), e); st.kWas = st.k;
    if (st.name) { if (U.uIn.value > 0.5) st.name.play = true; st.name.update(t, dt); }
    // Ab und zu rührt sich etwas von allein
    wait -= dt; if (wait < 0 && !st.z) { wait = 3.5 + Math.random() * 3; if (U.uHit.value > 2 && U.uIn.value >= END) { const g = [5, 6, 7, 8, 9, 10, 3, 12][Math.floor(Math.random() * 8)]; if (g === 12) notes.hit(spot.set(-0.8, 1.9, 0), false); else st.hit(g); } }
    // Der Code auf dem Monitor wächst nur, solange auch getippt wird
    typed += dt * st.busy; for (const k in screens) screens[k].tick(k === 'mon_screen' ? typed : t);
  };
  /** Steht die Kamera vor dem Automaten und nichts bewegt sich, muss nicht neu gezeichnet werden. */
  st.still = () => st.visit && st.z === 1 && awake < 0;
  const size = st.resize.bind(st); st.resize = () => { size(); placeName(); };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

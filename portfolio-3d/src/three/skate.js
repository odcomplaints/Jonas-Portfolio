// Rail zum Grinden vor dem Teppich im Fotostudio, dazu die Funken. Gefahren wird in ride() in visitor.js.
import * as THREE from 'three';

/** Spur vor dem Teppich, zur Kamera hin. Alle Maße im Raum: Mitte, halbe Länge und Höhe der Stange, dazu die Füße. */
export const LANE = 2.6, RAILING = { x: 0.95, half: 1.5, y: 0.105, feet: [-0.41, 0.27, 0.95, 1.63, 2.31] };

/** Stahl ohne Licht im Raum: der Glanz läuft als Verlauf um das Rohr, dazu feine Schleifspuren in Längsrichtung. */
function steel() {
  const c = document.createElement('canvas'), W = 1024, H = 256, g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, H); c.width = W; c.height = H;
  for (const [p, q] of [[0, '#8e9195'], [0.1, '#c9ccce'], [0.17, '#fdfdfc'], [0.23, '#c2c5c8'], [0.34, '#83868a'], [0.46, '#4b4c50'], [0.6, '#2f2f32'], [0.74, '#59595d'], [0.86, '#a3a5a8'], [1, '#8e9195']]) l.addColorStop(p, q); g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(20,20,24,.07)'; g.fillRect(Math.random() * W, Math.random() * H, 40 + Math.random() * 260, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

export function createRail() {
  const group = new THREE.Group(), L = RAILING.half, H = RAILING.y, R = 0.026, M = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), hits = [], add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); group.add(o); hits.push(o); return o; };
  // Rohr entlang x: der Verlauf beginnt oben und läuft nach vorn herum
  const tube = new THREE.CylinderGeometry(R, R, L * 2, 32, 1, true), uv = tube.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); tube.rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
  add(tube, M({ map: steel() }), 0, H - R, 0); for (const s of [-1, 1]) add(new THREE.SphereGeometry(R, 20, 12), M({ color: s > 0 ? '#8b8e92' : '#a9acaf' }), s * L, H - R, 0).scale.x = 0.35;
  const plate = ['#77797d', '#8d8f93', '#b9bcbf', '#4a4b4e', '#83868a', '#55565a'].map((c) => M({ color: c })), post = M({ color: '#66686c' }), bolt = M({ color: '#3e3f42' });
  for (const f of RAILING.feet) { const x = f - RAILING.x; add(new THREE.BoxGeometry(0.16, 0.012, 0.2), plate, x, 0.008, 0); add(new THREE.CylinderGeometry(0.016, 0.016, H - R, 14), post, x, (H - R) / 2, 0); for (const z of [-0.07, 0.07]) add(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 8), bolt, x + 0.05, 0.018, z); }
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d'); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(46,22,18,.55)'; const px = 1024 / (L * 2 + 0.5); g.fillRect(0.25 * px, 42, L * 2 * px, 14); for (const f of RAILING.feet) g.fillRect((f - RAILING.x + L + 0.25 - 0.09) * px, 28, 0.18 * px, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const shade = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 + 0.5, 0.5).rotateX(-Math.PI / 2), M({ map: t, transparent: true, depthWrite: false })); shade.position.y = 0.003; shade.renderOrder = -0.5; group.add(shade);
  group.position.set(RAILING.x, 0, LANE); group.traverse((o) => (o.frustumCulled = false)); return { group, hits };
}

/** Funken unter der Achse, emit(x, y, z, Fahrtrichtung) wirft ein paar neue. */
export function createSparks(n = 36) {
  const pos = new Float32Array(n * 6), v = Array.from({ length: n }, () => ({ t: 9, p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3() })), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); let k = 0;
  const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#ff7a1f', toneMapped: false })); mesh.frustumCulled = false; mesh.visible = false;
  return {
    mesh,
    emit(x, y, z, dir) { for (let i = 0; i < 2; i++) { const s = v[k++ % n]; s.t = 0; s.p.set(x, y, z); s.v.set(-dir * (0.3 + Math.random() * 1.1), 0.3 + Math.random() * 1.1, (Math.random() - 0.3) * 0.9); } },
    update(dt) {
      let any = false; v.forEach((s, i) => { s.t += dt; const on = s.t < 0.38; if (on) { any = true; s.v.y -= 6 * dt; s.p.addScaledVector(s.v, dt); if (s.p.y < 0.01) { s.p.y = 0.01; s.v.y *= -0.3; } } const l = on ? 0.03 : 0; pos.set([s.p.x, on ? s.p.y : -9, s.p.z, s.p.x - s.v.x * l, on ? s.p.y - s.v.y * l : -9, s.p.z - s.v.z * l], i * 6); });
      mesh.visible = any; geo.attributes.position.needsUpdate = true;
    },
  };
}

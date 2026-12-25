// Rail zum Grinden vor dem Teppich im Fotostudio, dazu die Funken. Gefahren wird in ride() in visitor.js.
import * as THREE from 'three';

/** Spur vor dem Teppich, zur Kamera hin. Alle Maße im Raum: Mitte, halbe Länge und Höhe der Stange. */
export const LANE = 2.6, RAILING = { x: 0.2, half: 0.62, y: 0.2 };

export function createRail() {
  const group = new THREE.Group(), M = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  // Kein Licht im Raum, deshalb bekommt jede Seite ihren festen Ton: rechts, links, oben, unten, vorn, hinten
  const red = ['#b8231f', '#cf2b26', '#f0463e', '#7d1614', '#d92e29', '#8c1a17'].map(M), blk = ['#1b1a1c', '#2b292c', '#454247', '#141315', '#252326', '#141315'].map(M);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); group.add(o); return o; }, L = RAILING.half, H = RAILING.y;
  const hits = [box(L * 2, 0.045, 0.06, 0, H - 0.0225, 0, red)];
  for (const s of [-1, 1]) hits.push(box(0.035, H - 0.055, 0.04, s * (L - 0.16), (H - 0.035) / 2 + 0.008, 0, blk), box(0.07, 0.016, 0.34, s * (L - 0.16), 0.008, 0, blk));
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(46,22,18,.5)'; g.fillRect(34, 40, 188, 15); for (const s of [-1, 1]) g.fillRect(128 + s * 70 - 7, 22, 14, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const shade = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 * 1.36, 0.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); shade.position.y = 0.003; shade.renderOrder = -0.5; group.add(shade);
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

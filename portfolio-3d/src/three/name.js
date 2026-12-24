// Der Name als 3D-Buchstaben im Zimmer. Zwei Varianten: 'wall' (an der Wand, rot hinterleuchtet)
// und 'floor' (große Blöcke auf dem Boden). Modelle und Texturen kommen aus blender/name.py.
import * as THREE from 'three';
import { loadModel, loadTexture, propMaterial, propUniforms } from './stage.js';

export const NAMES = ['wall', 'floor'];
const GAP = 0.09, COUNT = 11, END = (COUNT - 1) * GAP + 0.75;
// right: rechter Rand im Zimmer, dahinter beginnt der Platz für Klimmzüge und Teppich. m: Lage auf dem Handy
const PLACE = {
  wall: { right: -2.5, y: 1.1, max: 1.35, m: { x: -1.8, y: 2.0, z: 0, s: 1.3 } },
  floor: { right: -1.95, y: 0.5, max: 1.25, m: { x: -0.35, y: 0, z: 2.75, s: 1 } },
};

export async function createName(kind, scene) {
  const U = propUniforms(0, GAP), f = `name_${kind}`, group = new THREE.Group(), P = PLACE[kind];
  const [src, map, shade, glow] = await Promise.all([loadModel(f + '.glb'), loadTexture(f + '.webp'), loadTexture(f + '_shade.webp'), kind === 'wall' ? loadTexture('name_glow.webp') : null]);
  const quad = src.getObjectByName('shade').geometry;
  const mesh = new THREE.Mesh(src.getObjectByName('letters').geometry, propMaterial(map, U));
  mesh.frustumCulled = false;
  const flat = (m, order) => {
    const q = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
    q.renderOrder = order; group.add(q); return q.material;
  };
  const shadeMat = flat(shade, -1), glowMat = glow ? flat(glow, -0.5) : null;
  group.add(mesh); scene.add(group);
  mesh.geometry.computeBoundingBox();
  const b = mesh.geometry.boundingBox, v = new THREE.Vector3(), z = (b.min.z + b.max.z) / 2;

  const st = { kind, mesh, play: false, onPop: null };
  let seen = -1, wait = 6, next = -1, pause = 0, lit = 0;
  st.hit = (g) => { U.uHot.value = g; U.uHit.value = 0; };
  st.skip = () => { U.uIn.value = END; };
  st.dispose = () => { scene.remove(group); mesh.material.dispose(); shadeMat.dispose(); glowMat?.dispose(); };

  /** Links bündig zum Seitenrand (pad in Pixeln), rechts nie weiter als P.right. */
  st.place = (cam, w, pad, mobile) => {
    let left = P.m.x, s = P.m.s, y = P.m.y, dz = P.m.z;
    if (!mobile) {
      const px = (x) => (v.set(x, P.y, z).project(cam).x * 0.5 + 0.5) * w;
      let lo = -9, hi = P.right;
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (px(m) < pad) lo = m; else hi = m; }
      left = hi; dz = 0;
      s = Math.min(P.max, Math.max(0.5, (P.right - left) / (b.max.x - b.min.x)));
      y = kind === 'wall' ? (1 - s) * 1.05 : 0;
    }
    // Beim Skalieren muss die Rückseite an der Wand bleiben
    const back = kind === 'wall' ? -1.32 : z;
    group.scale.setScalar(s); group.position.set(left - b.min.x * s, y, back * (1 - s) + dz);
  };

  st.update = (t, dt) => {
    if (st.play && U.uIn.value < END) {
      U.uIn.value = Math.min(END, U.uIn.value + dt * 0.95);
      const n = Math.floor((U.uIn.value - 0.1) / GAP);
      if (n > seen && n < COUNT) { seen = n; st.onPop?.(n); }
    }
    const k = Math.min(1, Math.max(0, (U.uIn.value - 0.3) / (END - 0.3)));
    shadeMat.opacity = k; U.uHit.value += dt;
    if (glowMat) {
      // Springt an wie eine Leuchtreklame und atmet danach leicht
      if (k >= 1) lit += dt;
      const flicker = Math.sin(lit * 47) * Math.sin(lit * 19) > 0.1 ? 0.9 : 0.12;
      glowMat.opacity = lit <= 0 ? 0 : lit < 0.9 ? flicker : 0.86 + Math.sin(t * 1.4) * 0.09;
    }
    if (U.uIn.value < END) return;
    // Ab und zu läuft eine Welle durch den Namen
    wait -= dt; if (wait < 0) { wait = 9 + Math.random() * 6; next = 0; pause = 0; }
    if (next >= 0) { pause -= dt; if (pause <= 0) { st.hit(next++); pause = 0.12; if (next >= COUNT) next = -1; } }
  };
  return st;
}

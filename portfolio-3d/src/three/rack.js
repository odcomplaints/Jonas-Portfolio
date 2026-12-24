// Kleiderstange an der Wand mit T-Shirts, die beim Überfahren und Anklicken schwingen. Modell aus blender/rack.py.
import * as THREE from 'three';
import { SHIRTS } from '../content.js';
import { loadModel, loadTexture, pick } from './stage.js';

const RAIL = [2.56, -1.12]; // Höhe und Wandabstand der Stange, muss zu rack.py passen

export async function createRack(scene) {
  const n = SHIRTS.length, [src, rail, shade, ...tex] = await Promise.all([loadModel('rack.glb'), loadTexture('rack.webp'), loadTexture('rack_shade.webp'),
    ...SHIRTS.flatMap((s, i) => [loadTexture(`${s.id}-lit.webp`), loadTexture(`shirt${i}_back.webp`)])]);
  const mat = (map, o) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...o }), root = new THREE.Group(), meshes = [];
  const add = (name, m, to = root) => { const o = new THREE.Mesh(src.getObjectByName(name).geometry, m); o.frustumCulled = false; to.add(o); return o; };
  const sm = mat(shade, { transparent: true, depthWrite: false, opacity: 0 }); add('shade', sm).renderOrder = -1;
  const bar = new THREE.Group(), rp = src.userData.piv[0]; bar.position.copy(rp); add('rail', mat(rail), bar).position.copy(rp).negate(); root.add(bar);
  const list = Array.from({ length: n }, (_, i) => {
    const g = new THREE.Group(), x = src.userData.piv[i + 1].x; g.position.set(x, ...RAIL); root.add(g);
    for (const [part, m] of [['front', mat(tex[i * 2])], ['back', mat(tex[i * 2 + 1], { side: THREE.DoubleSide })]]) { const o = add(`shirt${i}_${part}`, m, g); o.position.set(-x, -RAIL[0], -RAIL[1]); meshes.push(o); }
    return { g, a: 0, v: 0, b: 0, w: 0, grow: 0 };
  });
  scene.add(root);
  return {
    count: n,
    at: (st, x, y) => { const h = pick(st, meshes, x, y); return h.g > 0 ? { i: h.g - 1, d: h.d } : null; },
    /** Anstupsen: das Shirt pendelt und dreht sich leicht am Haken. */
    push: (i, k = 1) => { list[i].v += 1.5 * k; list[i].w += (i % 2 ? -2.6 : 2.6) * k; },
    update(t, dt, u) {
      const k = Math.min(1, Math.max(0, u)); sm.opacity = k; bar.scale.x = Math.max(0.001, 1 - (1 - k) ** 3); bar.visible = k > 0;
      list.forEach((s, i) => {
        const was = s.grow; s.grow = Math.min(1, Math.max(0, (u - 0.7 - i * 0.2) / 0.5)); if (was < 0.5 && s.grow >= 0.5) s.v += 1.4;
        s.v += (-26 * s.a - 1.5 * s.v) * dt; s.a += s.v * dt; s.w += (-14 * s.b - 1.7 * s.w) * dt; s.b += s.w * dt;
        s.g.rotation.set(0, s.b + Math.sin(t * 0.7 + i) * 0.035, s.a + Math.sin(t * 1.1 + i * 2) * 0.008); s.g.scale.setScalar(Math.max(0.001, 1 - (1 - s.grow) ** 3)); s.g.visible = s.grow > 0;
      });
    },
  };
}

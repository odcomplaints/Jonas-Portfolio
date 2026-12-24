// Großansicht eines Shirts im Fenster: hängt am Bügel, lässt sich mit Maus oder Finger drehen.
import * as THREE from 'three';
import { Stage, loadModel, loadTexture } from './stage.js';

let st, group, wanted = 0;
async function build() {
  const el = document.createElement('div'); el.className = 'shirt-stage';
  st = new Stage(el, { fov: 24, watch: false }); const { scene, camera } = st;
  scene.add(new THREE.HemisphereLight('#ffffff', '#8d827a', 2.6));
  const key = new THREE.DirectionalLight('#fff4ea', 3.4); key.position.set(-2.4, 1.6, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffe3da', 1.3); rim.position.set(3, 1, -1.5); scene.add(rim);
  group = new THREE.Group(); scene.add(group);
  let a = 0, v = 0, x0 = null; st.spin = (k) => (v = k);
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = (e.clientX - x0) * 0.011; x0 = e.clientX; a += d; v = d * 40; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => (x0 = null));
  st.frame = (w, h) => { camera.position.set(0, 0, 2.05 * Math.max(1, 1.12 / (w / h))); camera.lookAt(0, 0, 0); };
  st.update = (t, dt) => {
    if (x0 === null) { a += v * dt; v *= Math.exp(-dt * 1.8); if (Math.abs(v) < 0.6) { const home = Math.round(a / (2 * Math.PI)) * 2 * Math.PI; a += (home + Math.sin(t * 0.8) * 0.32 - a) * Math.min(1, dt * 1.6); } }
    group.rotation.y = a; group.rotation.z = Math.sin(t * 1.3) * 0.012;
  };
  st.ready = true;
}
/** Zeigt Shirt i im Element box. */
export async function showShirt(box, i, id) {
  const me = ++wanted; if (!st) await build();
  const [src, map, back] = await Promise.all([loadModel('rack.glb'), loadTexture(`${id}.webp`), loadTexture(`shirt${i}_back.webp`)]); if (me !== wanted) return st;
  group.clear(); const c = src.userData.piv[i + 1];
  for (const part of ['front', 'back']) {
    const g = src.getObjectByName(`shirt${i}_${part}`).geometry; if (!g.attributes.normal) g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: part === 'front' ? map : back, roughness: 0.92, side: THREE.DoubleSide })); m.position.set(-c.x, -2.13, 1.12); group.add(m);
  }
  box.append(st.el); st.resize(); st.spin(3.2); return st;
}

import * as THREE from 'three';
import { Stage, figureLights, loadModel, loadTexture } from './stage.js';
import { Figure, POSES, blendPose } from './figure.js';

export async function createContact(el) {
  const st = new Stage(el, { fov: 25 }), { scene, camera: cam } = st;
  const [m, box, floor] = await Promise.all([loadModel('boxes.glb'), loadTexture('boxes.webp'), loadTexture('bfloor.webp')]);
  m.traverse((o) => { if (!o.isMesh) return; const f = o.name === 'floor'; o.material = new THREE.MeshBasicMaterial({ map: f ? floor : box, toneMapped: false, transparent: f, depthWrite: !f }); if (f) o.renderOrder = -1; });
  scene.add(m); figureLights(scene);
  const fig = (st.fig = new Figure()); scene.add(fig.root);
  const s = { x: 0, y: 0 }; let k = 0, left = 0;
  st.wave = (sec = 2.4) => (left = sec);
  st.frame = (w, h) => {
    const mob = w < 821, a = w / h; st.dist = mob ? Math.max(1, 0.62 / a) * 1.12 : Math.max(1, 1.45 / a);
    cam.setViewOffset(w, h, mob ? w * 0.08 : -w * 0.03, mob ? -h * 0.24 : -h * 0.15, w, h);
  };
  st.update = (t, dt) => {
    s.x += (st.pointer.x - s.x) * Math.min(1, dt * 4); s.y += (st.pointer.y - s.y) * Math.min(1, dt * 4);
    cam.position.set(0.3 + s.x * 0.3, 0.8 + 1.85 * st.dist - s.y * 0.12, 7.2 * st.dist); cam.lookAt(0.3, 0.8, -0.2);
    left = Math.max(0, left - dt); k += ((left > 0 ? 1 : 0) - k) * Math.min(1, dt * 7);
    fig.pose = blendPose(POSES.cross, POSES.wave, k); fig.offset.wave = k; fig.root.rotation.y = -0.08;
    fig.look.x = s.x * 0.6 + 0.05; fig.look.y = s.y * 0.28; fig.tick(t, dt);
  };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

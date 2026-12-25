// Umkleide: die Figur steht auf einer Drehscheibe, lässt sich drehen und probiert die Outfits an.
import * as THREE from 'three';
import { Stage, figureLights } from './stage.js';
import { Figure, POSES, blendPose } from './figure.js';

let st;
function build() {
  const el = document.createElement('div'); el.className = 'shirt-stage';
  st = new Stage(el, { fov: 24, watch: false }); const { scene, camera } = st; figureLights(scene);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.05, 64), new THREE.MeshStandardMaterial({ color: '#d92823', roughness: 0.6 })); disc.position.y = -0.025; scene.add(disc);
  const fig = new Figure(); scene.add(fig.root); let a = 0.4, v = 0, x0 = null, show = 0; st.spin = (k) => { v = k; show = 1; };
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = (e.clientX - x0) * 0.011; x0 = e.clientX; a += d; v = d * 40; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => (x0 = null));
  st.frame = (w, h) => { camera.position.set(0, 1.35, 5.6 * Math.max(1, 0.62 / (w / h))); camera.lookAt(0, 0.74, 0); };
  st.update = (t, dt) => {
    show = Math.max(0, show - dt * 0.7);
    if (x0 === null) { a += v * dt; v *= Math.exp(-dt * 1.8); if (Math.abs(v) < 0.6) { const home = Math.round(a / (2 * Math.PI)) * 2 * Math.PI; a += (home + Math.sin(t * 0.6) * 0.4 - a) * Math.min(1, dt * 1.6); } }
    fig.root.rotation.y = a; fig.pose = blendPose(POSES.stand, POSES.proud, Math.min(1, show * 2)); const q = Math.sin(show * 18) * show * show * 0.05; fig.root.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); fig.tick(t, dt);
  };
  st.ready = true;
}
export function showDressing(box) { if (!st) build(); box.append(st.el); st.resize(); st.spin(3); return st; }

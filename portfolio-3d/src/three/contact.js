import * as THREE from 'three';
import { Stage, figureLights, loadModel, loadTexture, propMaterial, propUniforms, pick } from './stage.js';
import { hakken } from './hakken.js';
import { Figure, POSES, blendPose } from './figure.js';

export async function createContact(el, calm) {
  const st = new Stage(el, { fov: 25 }), { scene, camera: cam } = st, GAP = 0.17, U = propUniforms(1, GAP), solid = [];
  const [src, box, floor] = await Promise.all([loadModel('boxes.glb'), loadTexture('boxes.webp'), loadTexture('bfloor.webp')]);
  let shade; const count = Object.keys(src.userData.piv).length, END = (count - 1) * GAP + 0.75;
  for (const m of src.children) {
    if (!m.isMesh) continue; const c = new THREE.Mesh(m.geometry); scene.add(c);
    if (m.name === 'floor') { shade = c.material = new THREE.MeshBasicMaterial({ map: floor, toneMapped: false, transparent: true, depthWrite: false }); c.renderOrder = -1; }
    else { c.material = propMaterial(box, U); c.frustumCulled = false; solid.push(c); }
  }
  figureLights(scene);
  const fig = (st.fig = new Figure()); scene.add(fig.root);
  let k = 0, left = 0, hop = 9, seen = 0; if (calm) U.uIn.value = END;
  st.play = calm; st.onLand = null;
  st.wave = (sec = 2.4) => (left = sec);
  st.hop = () => (hop = 0);
  /* Hakken: läuft, solange party > 0 ist */
  let party = 0, dance = 0, clock = 0, beat = -1; st.onBeat = null;
  st.dance = (sec) => { if (party <= 0) { clock = 0; beat = -1; } party = sec; };
  st.dancing = () => party > 0; st.fall = END / 0.8;
  st.hit = (g) => { U.uHot.value = g; U.uHit.value = 0; };
  const body = new THREE.Box3(new THREE.Vector3(-0.35, 0, -0.3), new THREE.Vector3(0.35, 1.72, 0.35)), tmp = new THREE.Vector3();
  st.at = (x, y) => { const h = pick(st, solid, x, y), f = h.ray.intersectBox(body, tmp); if (f && f.distanceTo(cam.position) < h.d) return 'figure'; return h.g < 0 ? null : h.g; };
  st.frame = (w, h) => {
    const mob = w < 821, a = w / h; st.dist = mob ? Math.max(1, 0.62 / a) * 1.12 : Math.max(1, 1.45 / a);
    cam.setViewOffset(w, h, mob ? w * 0.08 : -st.cw * 0.03, mob ? -h * 0.24 : -h * 0.15, w, h);
  };
  st.update = (t, dt) => {
    const s = st.sway;
    if (st.play && U.uIn.value < END) { U.uIn.value = Math.min(END, U.uIn.value + dt * 0.8); const n = Math.floor((U.uIn.value - 0.465) / GAP) + 1; while (seen < n && seen < count) st.onLand?.(seen++); }
    const fall = st.play ? Math.min(1, U.uIn.value / END) : 0; shade.opacity = 0.15 + 0.85 * fall * fall; U.uHit.value += dt; hop += dt;
    cam.position.set(0.3 + s.x * 0.3, 0.8 + 1.85 * st.dist - s.y * 0.12, 7.2 * st.dist); cam.lookAt(0.3, 0.8, -0.2);
    left = Math.max(0, left - dt); k += ((left > 0 ? 1 : 0) - k) * Math.min(1, dt * 7);
    const j = Math.min(1, hop / 0.42), up = Math.sin(j * Math.PI), land = Math.max(0, 1 - Math.abs(hop - 0.5) / 0.12);
    fig.pose = blendPose(POSES.cross, POSES.wave, k); fig.offset.wave = k; fig.root.rotation.y = -0.08; fig.root.position.y = up * 0.2;
    party = Math.max(0, party - dt); dance += ((party > 0 ? 1 : 0) - dance) * Math.min(1, dt * 9);
    if (dance > 0.01) {
      clock += dt; const h = hakken(clock); fig.pose = blendPose(fig.pose, h.pose, dance); fig.offset.wave *= 1 - dance; fig.root.position.y += h.y * dance; fig.root.rotation.y += Math.sin(clock * 0.9) * 0.3 * dance;
      if (h.beat !== beat) { beat = h.beat; if (party > 0) st.onBeat?.(beat); }
    } fig.root.scale.set(1 + land * 0.04, 1 - land * 0.05, 1 + land * 0.04);
    // Erst nach oben zu den Kisten schauen, dann zum Mauszeiger
    const up2 = fall > 0.02 && fall < 0.8 ? 1 - dance * 0.7 : 0; fig.look.x += (s.x * 0.6 + 0.05 + up2 * 0.45 - fig.look.x) * Math.min(1, dt * 6); fig.look.y += (s.y * 0.28 - up2 * 0.38 - fig.look.y) * Math.min(1, dt * 6); fig.tick(t, dt);
  };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

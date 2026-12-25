// Der Vorname als 3D-Buchstaben an der Wand, rot hinterleuchtet. Das O ist ein Basketballkorb, genau darunter steht der Mülleimer.
// Modell und Texturen kommen aus blender/name.py wall.
import * as THREE from 'three';
import { loadModel, loadTexture, propMaterial, propUniforms } from './stage.js';

const GAP = 0.09, COUNT = 5, END = (COUNT - 1) * GAP + 0.75;
// right: rechter Rand im Zimmer, dahinter beginnt der Platz für Klimmzüge und Teppich. m: Lage auf dem Handy
// Mitte des Rings im Modell, name.py gibt sie als KORB aus
const HOOP = new THREE.Vector3(-3.7775, 1.66, -0.965), HOOP_NO = 1;
const PLACE = {
  wall: { right: -2.92, y: 1.1, max: 1.35, m: { x: -2.68, y: 1.9, z: 0, s: 1.52, bin: [-1.72, -0.95] } },
};

/** Weicher runder Schatten auf dem Boden. */
const softShadow = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.12,.06,.05,o*pow(max(0.,1.-d),1.5));}' });
/** Zerknülltes rotes Papier, jede Fläche fest nach ihrer Richtung schattiert. */
export function paperBall() {
  const g = new THREE.IcosahedronGeometry(0.075, 2), p = g.attributes.position, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), col = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); v.multiplyScalar(0.86 + 0.16 * Math.sin(n.x * 9 + n.y * 5) * Math.sin(n.z * 8 - n.y * 6)); p.setXYZ(i, v.x, v.y, v.z); }
  for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); a.fromBufferAttribute(p, i + 1).sub(v); b.fromBufferAttribute(p, i + 2).sub(v); a.cross(b).normalize(); const l = 0.8 + 0.2 * (a.x * -0.4 + a.y * 0.7 + a.z * 0.5); for (let k = 0; k < 3; k++) col.push(l * l * 0.82, l * l * 0.03, l * l * 0.022); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
}

export async function createName(kind, scene) {
  const U = propUniforms(0, GAP), f = `name_${kind}`, group = new THREE.Group(), P = PLACE[kind];
  const [src, map, shade, glow, binMap] = await Promise.all([loadModel(f + '.glb'), loadTexture(f + '.webp'), loadTexture(f + '_shade.webp'), kind === 'wall' ? loadTexture('name_glow.webp') : null, loadTexture('bin.webp')]);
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

  /* Mülleimer: gleiches Modell, steht aber immer auf dem Boden */
  const Ub = propUniforms(), bin = new THREE.Mesh(src.getObjectByName('bin').geometry, propMaterial(binMap, Ub)), shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), softShadow());
  bin.frustumCulled = false; shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = -0.4; scene.add(bin, shadow);
  /* Papierkugeln */
  const balls = Array.from({ length: 8 }, () => { const m = paperBall(); m.visible = false; scene.add(m); return { m, t: -1, from: new THREE.Vector3(), in: false }; }), hoop = new THREE.Vector3();
  const DROP = 0.42;

  const st = { kind, mesh, bin, hoop, play: false, onPop: null, onNet: null, onBin: null };
  /** Wirft eine Papierkugel von einem Punkt im Zimmer durch den Korb in den Mülleimer. */
  st.toss = (from) => { const b = balls.find((q) => q.t < 0); if (!b) return false; b.from.copy(from); b.t = 0;
    // Jeder Wurf bekommt eine eigene Höhe, die Flugzeit folgt daraus wie bei echter Schwerkraft
    b.top = Math.max(hoop.y, from.y) + 0.8 + Math.random() ** 1.3 * 1.15; b.up = Math.sqrt(b.top - from.y); b.down = Math.sqrt(b.top - hoop.y); b.fly = 0.45 * (b.up + b.down); b.spin = 4 + Math.random() * 6; b.in = false; return true; };
  /** Wie weit fliegt gerade eine Kugel über den Bildrand hinaus? Die Kamera geht dann ein Stück mit. */
  st.over = () => balls.reduce((m, b) => (b.t >= 0 && b.t < b.fly * 0.62 ? Math.max(m, b.top - hoop.y - 0.8) : m), 0);
  st.hitBin = () => { Ub.uHot.value = 0; Ub.uHit.value = 0; };
  let seen = -1, wait = 6, next = -1, pause = 0, lit = 0;
  st.hit = (g) => { U.uHot.value = g; U.uHit.value = 0; };
  st.skip = () => { U.uIn.value = END; Ub.uIn.value = 1; };
  st.dispose = () => { scene.remove(group, bin, shadow, ...balls.map((b) => b.m)); mesh.material.dispose(); shadeMat.dispose(); glowMat?.dispose(); };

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
    hoop.copy(HOOP).multiplyScalar(s).add(group.position);
    const k = 0.6 + 0.4 * s, x = mobile ? P.m.bin[0] : hoop.x, zb = mobile ? P.m.bin[1] : hoop.z; bin.scale.setScalar(k); bin.position.set(x - HOOP.x * k, 0, zb - HOOP.z * k); shadow.position.set(x + 0.04, 0.006, zb + 0.03); shadow.scale.setScalar(k); st.mouth = 0.4 * k; st.binAt = [x, zb];
  };

  function fly(q, dt) {
    q.t += dt; const m = q.m, a = q.t / q.fly; m.visible = true; m.rotation.set(q.t * q.spin, q.t * 5, 0); m.scale.setScalar(1);
    if (a < 1) { // Bogen, der von oben in den Ring fällt
      const top = q.top, u = a * (q.up + q.down) - q.up;
      m.position.set(q.from.x + (hoop.x - q.from.x) * a, top - u * u, q.from.z + (hoop.z - q.from.z) * a); return;
    }
    if (!q.in) { q.in = true; st.hit(HOOP_NO); st.onNet?.(); }
    const d = (q.t - q.fly) / DROP, y1 = st.mouth + 0.04;
    if (d < 1) { const e = d * 0.55 + d * d * 0.45; m.position.set(hoop.x + (st.binAt[0] - hoop.x) * d, hoop.y + (y1 - hoop.y) * e, hoop.z + (st.binAt[1] - hoop.z) * d); return; }
    if (d - 1 < (dt * 1.5) / DROP) { st.hitBin(); st.onBin?.(); }
    m.scale.setScalar(Math.max(0.001, 1 - (d - 1) * 2)); if (d > 1.5) { q.t = -1; m.visible = false; }
  }

  st.update = (t, dt) => {
    if (st.play && U.uIn.value < END) {
      U.uIn.value = Math.min(END, U.uIn.value + dt * 0.95);
      const n = Math.floor((U.uIn.value - 0.1) / GAP);
      if (n > seen && n < COUNT) { seen = n; st.onPop?.(n); }
    }
    if (st.play && U.uIn.value > 0.5) Ub.uIn.value = Math.min(1, Ub.uIn.value + dt * 0.95); Ub.uHit.value += dt; shadow.material.uniforms.o.value = 0.45 * Math.min(1, Ub.uIn.value * 1.4);
    for (const q of balls) if (q.t >= 0) fly(q, dt);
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

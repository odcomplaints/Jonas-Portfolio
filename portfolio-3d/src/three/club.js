// Clublicht im Wohnzimmer: solange aufgelegt wird, geht das normale Licht aus. Eine Traverse mit vier Scheinwerfern und zwei
// Blitzern fährt herunter, dazu Laser. Die Tag-Texturen dienen dabei als Farbe der Dinge, beleuchtet wird im Shader.
import * as THREE from 'three';

const N = 4, TOP = 2.3, BACK = -1.85, SPREAD = [-1.65, -0.62, 0.62, 1.65], AMB = [0.055, 0.018, 0.037], WHITE = [1, 0.96, 0.97], RED = [1, 0.07, 0.05], CORAL = [1, 0.34, 0.24];
/** Kleinster Abstand zweier Blitze in Sekunden. Nicht verkürzen: mehr als drei Blitze pro Sekunde können epileptische Anfälle auslösen (WCAG 2.3.1). */
const GAP = 0.36;
const clamp = (x) => Math.min(1, Math.max(0, x));

export function createClub(root, ox, calm) {
  const V = () => Array.from({ length: N }, () => new THREE.Vector3()), U = { uW: { value: 0 }, uFlash: { value: 0 }, uWash: { value: 0 }, uFrom: { value: V() }, uDir: { value: V() }, uCol: { value: V() } };
  const LIGHT = `uniform float uW,uFlash,uWash;uniform vec3 uFrom[${N}],uDir[${N}],uCol[${N}];varying vec3 vRoom;
    vec3 club(){vec3 l=vec3(${AMB})+vec3(${WHITE.map((v) => v.toFixed(2))})*uFlash*.85;float room=1.-smoothstep(2.5,3.5,abs(vRoom.x));
      for(int i=0;i<${N};i++){vec3 d=vRoom-uFrom[i];float r=length(d);l+=uCol[i]*smoothstep(.972,.992,dot(d/r,uDir[i]))*2.1/(.6+.28*r)*room*(1.-smoothstep(2.2,2.9,vRoom.z));}
      return l+vec3(1.,.09,.07)*uWash*smoothstep(-1.5,-2.3,vRoom.z)*exp(-1.05*vRoom.y)*room;}`;

  /** Ein Material des Zimmers auf das Clublicht hören lassen. */
  const light = (m) => {
    const first = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => 'club' + key;
    m.onBeforeCompile = (s, r) => {
      first.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoom;').replace('#include <project_vertex>', `#include <project_vertex>\nvRoom=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${ox.toFixed(1)},0.,0.);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LIGHT).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),club(),uW);');
    };
    return m;
  };

  /* Traverse mit Scheinwerfern */
  const rig = new THREE.Group(), M = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), dark = M('#2a272b'), mid = M('#454046'), edge = M('#1a181b'), add = (o, g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); o.add(q); return q; }, W = 4.1;
  for (const [y, z] of [[0, -0.08], [0, 0.08], [0.15, 0]]) add(rig, new THREE.CylinderGeometry(0.016, 0.016, W, 10).rotateZ(Math.PI / 2), y ? mid : dark, 0, y, z);
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const b = add(rig, new THREE.CylinderGeometry(0.007, 0.007, 0.2, 6), dark, -W / 2 + (i + 0.5) * (W / 20), 0.075, s * 0.04); b.rotation.set(s * -0.5, 0, (i % 2 ? 1 : -1) * 0.65); }
  for (const x of [-1.5, 1.5]) add(rig, new THREE.CylinderGeometry(0.006, 0.006, 3, 6), edge, x, 1.65, 0);
  const cone = new THREE.CylinderGeometry(0.05, 0.62, 4.6, 40, 1, true).translate(0, -2.3, 0).rotateX(-Math.PI / 2), heads = SPREAD.map((x) => { // Kegel zeigt nach +z
    const g = new THREE.Group(); g.position.set(x, -0.14, 0); rig.add(g); add(rig, new THREE.BoxGeometry(0.13, 0.05, 0.13), edge, x, -0.035, 0); add(g, new THREE.CylinderGeometry(0.066, 0.052, 0.17, 20).rotateX(Math.PI / 2), dark); const lens = add(g, new THREE.CircleGeometry(0.054, 24), M('#fff'), 0, 0, 0.087);
    const beam = add(g, cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector3() } },
      vertexShader: 'varying vec3 n,v;varying float l;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;l=position.z/4.6;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform vec3 c;varying vec3 n,v;varying float l;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*pow(e,2.2)*.3*pow(1.-l,1.3),1.);\n#include <colorspace_fragment>\n}' }), 0, 0, 0.08);
    beam.renderOrder = 6; return { g, lens, beam };
  });
  const strobes = [-1.13, 1.13].map((x) => { add(rig, new THREE.BoxGeometry(0.42, 0.13, 0.07), edge, x, -0.1, 0); return add(rig, new THREE.PlaneGeometry(0.38, 0.09), M('#fff'), x, -0.1, 0.037); });

  /* Laser: zwei Fächer aus der Mitte der Traverse */
  const ray = new THREE.CylinderGeometry(0.0045, 0.0045, 7, 6).translate(0, -3.5, 0).rotateX(-Math.PI / 2), laser = new THREE.MeshBasicMaterial({ color: '#ff3a2c', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), fans = [-0.09, 0.09].map((x) => { const g = new THREE.Group(); g.position.set(x, -0.09, 0.05); g.rotation.order = 'ZXY'; for (let i = 0; i < 7; i++) { const m = add(g, ray, laser); m.renderOrder = 6; } rig.add(g); return g; }); add(rig, new THREE.BoxGeometry(0.34, 0.1, 0.1), edge, 0, -0.09, 0);
  rig.traverse((o) => (o.frustumCulled = false)); rig.visible = false; root.add(rig);

  const at = new THREE.Vector3(), q = new THREE.Quaternion(), wq = new THREE.Quaternion(), look = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), zero = new THREE.Vector3(), aim = heads.map(() => new THREE.Vector3(0, -1, 0.6)), lamp = heads.map(() => 0);
  let T = 0, last = -9, slot = -1;
  const st = {
    k: 0, on: false, U, light,
    /** Helligkeit der Umgebung, damit der Hintergrund der Seite mitgeht. */
    tint: (c) => { const f = U.uFlash.value * 0.85, w = U.uW.value; return c.setRGB(...['r', 'g', 'b'].map((n, i) => c[n] * (1 + (AMB[i] + WHITE[i] * f - 1) * w))); },
    off() { st.k = 0; st.on = false; U.uW.value = U.uFlash.value = 0; rig.visible = false; },
    /** on: es wird aufgelegt, drop: Hände oben, dann übernehmen die Blitzer. */
    update(dt, on, drop) {
      if (on && !st.on) { T = 0; last = -9; slot = -1; } st.on = on; const d = (on ? 1 : 0) - st.k; if (!on && st.k === 0) { rig.visible = false; return; }
      st.k = clamp(st.k + Math.sign(d) * Math.min(Math.abs(d), dt * (on ? 1.5 : 1.25))); T += dt; const k = st.k, w = clamp(k * 1.7), beat = T * 2, n = Math.floor(beat), ph = beat - n, bar = Math.floor(T / 4) % 2, mode = calm ? 0 : drop ? 1 : bar ? 2 : 0;
      U.uW.value = w; rig.visible = true; const y = clamp(k * 1.1), rise = 1 - (1 - y) ** 3; rig.position.set(0, TOP + (1 - rise) * 1.5, BACK);
      // Blitze: beim Drop dicht hintereinander, sonst auf jeden vierten Schlag
      U.uFlash.value *= Math.exp(-dt * (mode === 1 ? 17 : 9)); const s = mode === 1 ? Math.floor(T / GAP) : 1e5 + (n >> 2); if (s !== slot) { slot = s; if (on && !calm && k > 0.9 && T - last > GAP - 0.02) { last = T; U.uFlash.value = mode === 1 ? 1 : 0.6; } }
      const f = U.uFlash.value; for (const m of strobes) m.material.color.setScalar(0.1 + f * 0.9); U.uWash.value = k * (mode === 1 ? 0.25 : 0.75 + 0.2 * (1 - ph));
      const v = calm ? 0.25 : 1; heads.forEach((h, i) => {
        const side = i < 2 ? -1 : 1, a = T * v; // Ziel auf dem Boden: kreuzen, fächern oder beim Drop still stehen
        if (mode === 0) at.set(SPREAD[i] * 0.75 + Math.sin(a * 1.6 + i * 1.3) * 1.1, 0, 0.9 + Math.cos(a * 1.1 + i * 2) * 0.8); else if (mode === 2) at.set(-side * (0.5 + (i % 3 ? 0.9 : 0)) + Math.sin(a * 2.2) * 0.7 * side, 0, 0.6 + Math.sin(a * 1.5 + i) * 0.5); else at.set(SPREAD[i] * 1.15, 0, 1.5);
        at.sub(new THREE.Vector3(SPREAD[i], TOP - 0.14, BACK)).normalize(); aim[i].lerp(at, Math.min(1, dt * 7)).normalize(); look.lookAt(aim[i], zero, up); h.g.quaternion.setFromRotationMatrix(look);
        const want = mode === 1 ? 0.22 : mode === 2 ? (n % N === [0, 2, 1, 3][i] || calm ? 1 : 0.3) : 0.9; lamp[i] += (want - lamp[i]) * Math.min(1, dt * 14); const c = (i + (n >> 3)) % 3 === 0 ? WHITE : i % 2 ? RED : CORAL, b = lamp[i] * clamp(k * 3 - 2);
        U.uCol.value[i].fromArray(c).multiplyScalar(b); U.uDir.value[i].copy(aim[i]); U.uFrom.value[i].set(SPREAD[i], rig.position.y - 0.14, BACK); h.beam.material.uniforms.c.value.fromArray(c).multiplyScalar(b); h.lens.material.color.setRGB(...c.map((x) => 0.08 + x * b));
      });
      laser.opacity = clamp(k * 3 - 2) * (mode === 2 ? 0.85 : mode === 1 ? 0.5 : 0); laser.visible = laser.opacity > 0.01;
      fans.forEach((g, j) => { const e = j ? 1 : -1, open = mode === 1 ? 0.16 : 0.09 + 0.07 * Math.sin(T * 1.7); g.rotation.set(0.42 + Math.sin(T * 1.3 + j) * 0.12, e * (0.45 + Math.sin(T * 0.9) * 0.2), 0); g.children.forEach((m, i) => (m.rotation.y = (i - 3) * open)); });
    },
  };
  return st;
}

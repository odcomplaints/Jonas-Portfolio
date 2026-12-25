// Clublicht im Wohnzimmer: solange aufgelegt wird, geht das normale Licht aus. Eine Traverse mit vier Scheinwerfern und zwei
// Blitzern fährt herunter, dazu Laser auf den Boxen. Die Tag-Texturen dienen dabei als Farbe der Dinge, beleuchtet wird im Shader.
// Damit es ruhig wirkt: alles spiegelt sich um das Pult, es gibt nur Rot und Weiß, und kein Strahl kreuzt die Figur.
import * as THREE from 'three';

const N = 4, TOP = 2.3, BACK = -1.85, MID = 0.62, SPREAD = [-1.85, -0.95, 0.95, 1.85], AMB = [0.032, 0.013, 0.021], WHITE = [1, 0.95, 0.93], RED = [1, 0.055, 0.04];
/** Laser: oben auf den beiden Boxen, der Fächer steht hinter der Figur und zeigt nach oben. */
const LASER = [[-0.68, 1.31, -1.82, -1], [1.94, 1.31, -1.82, 1]], RAYS = 6;
/** Kleinster Abstand zweier Blitze in Sekunden. Nicht verkürzen: mehr als drei Blitze pro Sekunde können epileptische Anfälle auslösen (WCAG 2.3.1). */
const GAP = 0.36, DESKX = 0.2;
const clamp = (x) => Math.min(1, Math.max(0, x)), soft = (x) => x * x * (3 - 2 * x);
/** Licht nur addieren und die Deckkraft der Leinwand nicht anfassen: hinter ihr liegt die helle Seite, ein ausgehender Strahl würde sonst als schwarzer Kegel stehen bleiben. */
const GLOW = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export function createClub(root, ox, calm) {
  const V = () => Array.from({ length: N }, () => new THREE.Vector3()), U = { uW: { value: 0 }, uFlash: { value: 0 }, uWash: { value: 0 }, uKey: { value: 0 }, uFrom: { value: V() }, uDir: { value: V() }, uCol: { value: V() } };
  const LIGHT = `uniform float uW,uFlash,uWash,uKey;uniform vec3 uFrom[${N}],uDir[${N}],uCol[${N}];varying vec3 vRoom;
    vec3 club(){vec3 l=vec3(${AMB})+vec3(${WHITE.map((v) => v.toFixed(2))})*uFlash*.95;float room=1.-smoothstep(3.,4.2,abs(vRoom.x));
      for(int i=0;i<${N};i++){vec3 d=vRoom-uFrom[i];float r=length(d);l+=uCol[i]*smoothstep(.978,.997,dot(d/r,uDir[i]))*1.15/(.6+.28*r)*room*(1.-smoothstep(3.4,4.6,vRoom.z));}
      vec3 k=vRoom-vec3(.2,.7,.15);l+=vec3(1.,.88,.8)*uKey*(.75*exp(-dot(k,k)*1.5));
      vec2 q=(vRoom.xy-vec2(${MID.toFixed(2)},1.35))*vec2(.55,.8);l+=vec3(1.,.05,.045)*uWash*(1.-smoothstep(-2.2,-1.2,vRoom.z))*exp(-dot(q,q)*1.7)*room;return l;}`;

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

  /* Boden und Wand: im Zimmer sind dort nur Schatten gebacken, für Lichtflecken und den roten Schein braucht es echte Flächen */
  const paper = light(new THREE.MeshBasicMaterial({ color: '#e9e4df', transparent: true, depthWrite: false, toneMapped: false })), ground = [new THREE.PlaneGeometry(14, 9).rotateX(-Math.PI / 2).translate(0, -0.004, 2.2), new THREE.PlaneGeometry(14, 7).translate(0, 3.496, -2.305)].map((g) => { const m = new THREE.Mesh(g, paper); m.renderOrder = -3; m.frustumCulled = m.visible = false; root.add(m); return m; });

  /* Traverse mit Scheinwerfern */
  const rig = new THREE.Group(), M = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), dark = M('#2a272b'), mid = M('#454046'), edge = M('#1a181b'), add = (o, g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); o.add(q); return q; }, W = 4.5;
  for (const [y, z] of [[0, -0.08], [0, 0.08], [0.15, 0]]) add(rig, new THREE.CylinderGeometry(0.016, 0.016, W, 10).rotateZ(Math.PI / 2), y ? mid : dark, 0, y, z);
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const b = add(rig, new THREE.CylinderGeometry(0.007, 0.007, 0.2, 6), dark, -W / 2 + (i + 0.5) * (W / 20), 0.075, s * 0.04); b.rotation.set(s * -0.5, 0, (i % 2 ? 1 : -1) * 0.65); }
  for (const x of [-1.5, 1.5]) add(rig, new THREE.CylinderGeometry(0.006, 0.006, 3, 6), edge, x, 1.65, 0);
  const cone = new THREE.CylinderGeometry(0.045, 0.42, 4.6, 48, 1, true).translate(0, -2.3, 0).rotateX(-Math.PI / 2), heads = SPREAD.map((x) => { // Kegel zeigt nach +z
    const g = new THREE.Group(); g.position.set(x, -0.14, 0); rig.add(g); add(rig, new THREE.BoxGeometry(0.13, 0.05, 0.13), edge, x, -0.035, 0); add(g, new THREE.CylinderGeometry(0.066, 0.052, 0.17, 20).rotateX(Math.PI / 2), dark); const lens = add(g, new THREE.CircleGeometry(0.054, 24), M('#fff'), 0, 0, 0.087);
    const beam = add(g, cone, new THREE.ShaderMaterial({ ...GLOW, uniforms: { c: { value: new THREE.Vector3() } },
      vertexShader: 'varying vec3 n,v;varying float l;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;l=position.z/4.6;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform vec3 c;varying vec3 n,v;varying float l;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*pow(e,2.6)*.3*pow(1.-l,1.7),1.);\n#include <colorspace_fragment>\n}' }), 0, 0, 0.08);
    beam.renderOrder = 6; return { g, lens, beam };
  });
  const strobes = [-1.4, 1.4].map((x) => { add(rig, new THREE.BoxGeometry(0.42, 0.13, 0.07), edge, x, -0.1, 0); return add(rig, new THREE.PlaneGeometry(0.38, 0.09), M('#fff'), x, -0.1, 0.037); });

  /* Laser: je ein Fächer pro Box, jeder Strahl ist ein flaches Band, das zum Ende hin ausläuft */
  const band = new THREE.PlaneGeometry(0.026, 3.4).translate(0, 1.7, 0), laser = new THREE.ShaderMaterial({ ...GLOW, uniforms: { o: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float o;varying vec2 u;void main(){float d=abs(u.x-.5)*2.,a=pow(1.-u.y,1.4)*smoothstep(0.,.015,u.y);gl_FragColor=vec4((vec3(1.,.1,.07)*pow(1.-d,1.6)+vec3(.9,.55,.45)*(1.-smoothstep(0.,.3,d)))*a*o,1.);\n#include <colorspace_fragment>\n}' });
  const fans = LASER.map(([x, y, z, side]) => { const g = new THREE.Group(); g.position.set(x, y, z); for (let i = 0; i < RAYS; i++) add(g, band, laser, 0, 0.05, i * 0.004).renderOrder = 6; const box = new THREE.Group(); box.position.set(x, y, z); add(box, new THREE.BoxGeometry(0.2, 0.08, 0.12), edge, 0, 0.01, 0); root.add(g, box); return { g, box, side }; });
  root.add(rig); for (const o of [rig, ...fans.flatMap((f) => [f.g, f.box])]) { o.traverse((q) => (q.frustumCulled = false)); o.visible = false; }

  const at = new THREE.Vector3(), look = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), zero = new THREE.Vector3(), aim = heads.map(() => new THREE.Vector3(0, -1, 0.6)), lamp = heads.map(() => 0);
  const hide = () => { rig.visible = false; for (const m of ground) m.visible = false; for (const f of fans) f.g.visible = f.box.visible = false; };
  let T = 0, last = -9, slot = -1, lift = 0; // lift: wie weit die Traverse unten ist
  const st = {
    k: 0, on: false, U, light,
    /** Helligkeit der Umgebung, damit der Hintergrund der Seite mitgeht. */
    tint: (c) => { const f = U.uFlash.value * 0.95, w = U.uW.value; return c.setRGB(...['r', 'g', 'b'].map((n, i) => c[n] * (1 + (AMB[i] + WHITE[i] * f - 1) * w))); },
    off() { st.k = lift = 0; st.on = false; U.uW.value = U.uFlash.value = 0; hide(); },
    /** on: es wird aufgelegt, drop: Hände oben, dann übernehmen die Blitzer. */
    update(dt, on, drop) {
      if (on && !st.on) { T = 0; last = -9; slot = -1; } st.on = on; const d = (on ? 1 : 0) - st.k; if (!on && st.k === 0 && lift === 0) { hide(); return; }
      st.k = clamp(st.k + Math.sign(d) * Math.min(Math.abs(d), dt * (on ? 1.5 : 2.2))); lift = clamp(lift + dt * (on ? 1.65 : -1.5)); T += dt; const k = st.k, w = on ? clamp(k * 1.7) : soft(k), beat = T * 2, n = Math.floor(beat), ph = beat - n, bar = Math.floor(T / 4) % 2, mode = calm ? 0 : drop ? 1 : bar ? 2 : 0;
      U.uW.value = w; rig.visible = true; paper.opacity = w; for (const m of ground) m.visible = w > 0; const rise = on ? 1 - (1 - lift) ** 3 : soft(lift); rig.position.set(0, TOP + (1 - rise) * 1.5, BACK);
      // Blitze nur beim Drop, dazwischen ist es fast dunkel. Sonst trägt das bewegte Licht allein.
      U.uFlash.value *= Math.exp(-dt * 15); const s = mode === 1 ? Math.floor(T / GAP) : -1; if (s !== slot) { slot = s; if (s >= 0 && on && k > 0.9 && T - last > GAP - 0.02) { last = T; U.uFlash.value = 1; } }
      const f = U.uFlash.value, full = on ? clamp(k * 3 - 2) : soft(k) * k * k, v = calm ? 0.3 : 1, pulse = (1 - ph) ** 2; for (const m of strobes) m.material.color.setScalar(0.1 + f * 0.9);
      U.uKey.value += ((mode === 1 ? 0.25 : 0.95) * full - U.uKey.value) * Math.min(1, dt * 8); U.uWash.value += ((mode === 1 ? 0.12 : 0.62 + (calm ? 0 : 0.2 * pulse)) * full - U.uWash.value) * Math.min(1, dt * 14);
      // Scheinwerfer: links und rechts spiegelbildlich. Die Ziele bleiben neben dem Pult, die Lichtkegel laufen also nie über die Figur.
      heads.forEach((h, i) => {
        const side = i < 2 ? -1 : 1, outer = i % 3 === 0, a = T * v * 0.9 + (outer ? 0 : 1.6), out = outer ? 2.15 + Math.sin(a) * 0.45 : 1.55 + Math.sin(a) * 0.3;
        at.set(DESKX + side * out - SPREAD[i], -(TOP - 0.14), (outer ? 0.5 : 1.1) + Math.cos(a * 0.7) * 0.5 - BACK).normalize(); aim[i].lerp(at, Math.min(1, dt * 7)).normalize(); look.lookAt(aim[i], zero, up); h.g.quaternion.setFromRotationMatrix(look);
        const want = mode === 1 ? 0.12 : mode === 2 && !calm ? (n % 2 === (outer ? 0 : 1) ? 1 : 0.22) : 0.85; lamp[i] += (want - lamp[i]) * Math.min(1, dt * 12); const c = outer ? RED : WHITE, b = lamp[i] * full * (outer ? 1 : 0.7);
        U.uCol.value[i].fromArray(c).multiplyScalar(b); U.uDir.value[i].copy(aim[i]); U.uFrom.value[i].set(SPREAD[i], rig.position.y - 0.14, BACK); h.beam.material.uniforms.c.value.fromArray(c).multiplyScalar(b); h.lens.material.color.setRGB(...c.map((x) => 0.08 + x * b));
      });
      // Laser: der Fächer öffnet und schließt sich hinter der Figur
      const open = mode === 1 ? 0.17 : 0.1 + 0.06 * Math.sin(T * v * 1.4), tilt = 0.42 + Math.sin(T * v * 0.8) * 0.22, glow = full * (mode === 1 ? 0.9 : mode === 2 ? 0.75 : 0); laser.uniforms.o.value = Math.min(laser.uniforms.o.value + (glow - laser.uniforms.o.value) * Math.min(1, dt * 10), full);
      for (const q of fans) { q.box.visible = true; q.box.scale.setScalar(Math.max(0.001, rise)); q.g.visible = laser.uniforms.o.value > 0.01; q.g.children.forEach((m, i) => (m.rotation.z = -q.side * (tilt + (i - (RAYS - 1) / 2) * open))); }
    },
  };
  return st;
}

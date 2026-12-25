// Fotostudio neben dem Zimmer: Kleiderstange mit Shirts, Softbox, Kamera, Spiegel und Kartons.
// Ein Pfeil auf dem Boden schwenkt hinüber, ein zweiter wieder zurück. Modelle aus blender/studio.py, Drucke aus blender/shirts.py.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { SHIRTS } from '../content.js';
import { createRail } from './skate.js';
import { loadModel, loadTexture, propMaterial, propUniforms, pick } from './stage.js';

/** Mitte des Studios im gemeinsamen Raum, weit genug links, damit man das Zimmer nicht mehr sieht. */
export const CX = -11;
const RAIL = [1.52, -1.45], SPAN = [-1.2, 1.2], YAW = 0.593, SIZE = 0.96; // muss zu studio.py passen
// Reihenfolge der Gruppen in studio.py
const PROPS = ['rack', 'tripod', 'softbox', 'mirror', 'box0', 'box1', 'box2', 'box3', 'tape', 'plant', 'rug'], END = PROPS.length * 0.075 + 0.75;
const clamp = (x) => Math.min(1, Math.max(0, x)), back = (x) => { const y = clamp(x) - 1; return 1 + 2.7 * y ** 3 + 1.7 * y * y; };

/** Dicker Pfeil, der flach auf dem Boden liegt. dir -1 zeigt nach links, 1 nach rechts. */
export function arrow(dir, word) {
  const s = new THREE.Shape(), P = [[-0.62, 0], [-0.2, 0.36], [-0.2, 0.17], [0.6, 0.17], [0.6, -0.17], [-0.2, -0.17], [-0.2, -0.36]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x * -dir, y) : s.moveTo(x * -dir, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelThickness: 0.022, bevelSize: 0.035, bevelSegments: 4 }).rotateX(-Math.PI / 2), group = new THREE.Group(), inner = new THREE.Group();
  const top = new THREE.MeshBasicMaterial({ color: '#e5322d', toneMapped: false }), side = new THREE.MeshBasicMaterial({ color: '#a81d1c', toneMapped: false }), mesh = new THREE.Mesh(g, [top, side]); inner.add(mesh);
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'); q.filter = 'blur(16px)'; q.fillStyle = 'rgba(40,18,14,.5)';
  q.beginPath(); P.forEach(([x, y]) => q.lineTo(256 + x * -dir * 300, 128 + y * 250)); q.fill();
  const flat = (cv, w, h, y, o) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.position.y = y; m.renderOrder = o; return m; };
  const shade = flat(c, 1.7, 1.02, 0.004, -0.5); shade.position.set(0.03, 0.004, 0.02); group.add(shade, inner);
  if (word) { const w = document.createElement('canvas'); w.width = 512; w.height = 160; const e = w.getContext('2d'); e.font = '800 130px "Gabarito Variable"'; e.textAlign = 'center'; e.textBaseline = 'middle'; e.fillStyle = '#fff6f0'; e.fillText(word, 256, 84); const t = flat(w, 0.8, 0.25, 0.056, 3); t.position.x = -dir * 0.17; inner.add(t); }
  let hot = 0, pop = 0; const st = { group, mesh, over: false, pop: 0 };
  st.update = (t, dt, show) => {
    pop = clamp(pop + (show ? dt : -dt) * 2.2); hot += ((st.over ? 1 : 0) - hot) * Math.min(1, dt * 9); group.visible = pop > 0;
    const beat = Math.max(0, Math.sin(t * 2.4)) ** 3; inner.position.x = dir * (beat * 0.09 + hot * 0.1); group.scale.setScalar(Math.max(0.001, back(pop) * (st.size || 1) * (1 + hot * 0.07))); shade.material.opacity = pop;
    top.color.set(st.over ? '#ff4038' : '#e5322d');
  };
  return st;
}

export async function createStudio(scene) {
  const [src, one, map, rugMap, floor, wall, light, lightB, hang, ...prints] = await Promise.all([loadModel('studio.glb'), loadModel('shirt.glb'), ...['studio', 'rug', 'sfloor', 'swall', 'shirt_light', 'shirt_back', 'hanger', ...SHIRTS.map((s) => 'shirt_' + s.id)].map((n) => loadTexture(n + '.webp'))]);
  const root = new THREE.Group(), U = propUniforms(), solid = [], lit = [], shade = []; root.position.x = CX; root.visible = false; scene.add(root);
  const add = (o) => { o.frustumCulled = false; root.add(o); return o; }, geo = (n, s = src) => s.getObjectByName(n).geometry;
  for (const [n, m] of [['studio', map], ['rug', rugMap]]) { const o = add(new THREE.Mesh(geo(n), propMaterial(m, U))); solid.push(o); lit.push(o.material); }
  const lamp = add(new THREE.Mesh(geo('glow'), propMaterial(null, U, { color: '#fffaf3' })));
  for (const [n, m] of [['floor', floor], ['wall', wall]]) { const o = add(new THREE.Mesh(geo('s' + n), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }))); o.renderOrder = -1; shade.push(o.material); }

  /* Spiegel, lehnt schräg an der Wand */
  const arch = new THREE.Shape(), r = 0.38, h = 1.8, b = 0.05; arch.moveTo(-r, b); arch.lineTo(r, b); arch.lineTo(r, h - r); arch.absarc(0, h - r, r, 0, Math.PI); arch.lineTo(-r, b);
  const mirror = new Reflector(new THREE.ShapeGeometry(arch, 24), { textureWidth: 768, textureHeight: 1536, color: '#eae6e3', multisample: 4 }), draw = mirror.onBeforeRender, old = new THREE.Color();
  mirror.position.set(2.62, 0.02, -1.82); mirror.rotation.set(-0.1222, -0.4189, 0, 'YXZ'); mirror.translateZ(0.048); add(mirror);
  // Der Raum hat keinen eigenen Hintergrund, im Spiegel muss die Seitenfarbe stehen
  mirror.onBeforeRender = (R, s, c) => { R.getClearColor(old); const a = R.getClearAlpha(); R.setClearColor('#e9e4df', 1); draw.call(mirror, R, s, c); R.setClearColor(old, a); };

  /* Shirts */
  const n = SHIRTS.length, hanger = new THREE.MeshBasicMaterial({ map: hang, toneMapped: false }), hits = [];
  const list = SHIRTS.map((s, i) => {
    const g = new THREE.Group(), cloth = (o, l) => { l.channel = 0; const m = new THREE.MeshBasicMaterial({ ...o, lightMap: l, lightMapIntensity: Math.PI, toneMapped: false, side: THREE.DoubleSide }); lit.push(m); return m; };
    g.position.set(SPAN[0] + ((SPAN[1] - SPAN[0]) * i) / Math.max(1, n - 1), ...RAIL);
    for (const [part, m] of [['front', cloth({ map: prints[i] }, light)], ['back', cloth({ color: s.cloth }, lightB)], ['hanger', hanger]]) { const o = new THREE.Mesh(geo(part, one), m); o.frustumCulled = false; o.userData.i = i; g.add(o); hits.push(o); }
    root.add(g); return { g, a: 0, v: 0, yaw: YAW, w: 0, grow: 0 };
  });

  const rail = createRail(); root.add(rail.group);
  const go = arrow(-1, 'Shirts'), home = arrow(1); scene.add(go.group); root.add(home.group);
  let flash = 0; const ray = new THREE.Raycaster(), hit = (st, o, x, y) => { ray.setFromCamera({ x, y: -y }, st.camera); return ray.intersectObjects(o, false)[0]; };
  const S = {
    root, go, home, over: -1, open: false, onPop: null,
    skip: () => { U.uIn.value = END + 9; },
    at(st, x, y) {
      if (hit(st, [home.mesh], x, y)) return 'home'; if (hit(st, rail.hits, x, y)) return 's:rail';
      const p = pick(st, solid, x, y), s = hit(st, hits, x, y), m = hit(st, [mirror, lamp], x, y), d = Math.min(p.g < 0 ? 99 : p.d, m?.distance ?? 99);
      if (s && s.distance < d) return 'shirt' + s.object.userData.i;
      return d > 98 ? null : m && m.distance <= p.d ? (m.object === mirror ? 's:mirror' : 's:softbox') : 's:' + PROPS[p.g];
    },
    hit: (name) => { U.uHot.value = PROPS.indexOf(name); U.uHit.value = 0; },
    /** Blitz: alles wird kurz überbelichtet. */
    flash: () => { flash = 1; S.hit('softbox'); },
    push: (i, k = 1) => { list[i].v += 1.5 * k; list[i].w += 2.2 * k; },
    /** e: wie weit ist die Kamera schon drüben (0..1) */
    update(t, dt, e, inRoom) {
      go.update(t, dt, inRoom); home.update(t, dt, e > 0.9); const on = e > 0.001; root.visible = on; if (!on) return;
      if (e > 0.35) { const was = Math.floor((U.uIn.value - 0.1) / 0.075); U.uIn.value += dt * 0.95; const now = Math.floor((U.uIn.value - 0.1) / 0.075); if (now > was && now >= 0 && now < PROPS.length + n) S.onPop?.(); }
      U.uHit.value += dt; rail.group.scale.setScalar(Math.max(0.001, back((U.uIn.value - 0.8) / 0.6))); for (const m of shade) m.opacity = clamp((U.uIn.value - 0.1) / 0.9);
      flash = Math.max(0, flash - dt * 1.9); const f = 1 + flash * flash * 1.5; for (const m of lit) m.lightMap ? (m.lightMapIntensity = Math.PI * f) : m.color.setScalar(f);
      list.forEach((s, i) => {
        s.grow = clamp((U.uIn.value - 0.5 - i * 0.075) / 0.6);
        // Das Shirt unter dem Zeiger dreht sich nach vorn, die anderen machen Platz
        const near = S.over < 0 ? 0 : i - S.over, want = S.over < 0 ? YAW : near === 0 ? 0.24 : YAW + 0.42 / Math.abs(near);
        s.v += (-26 * s.a - 1.6 * s.v) * dt; s.a += s.v * dt; s.w += ((want - s.yaw) * 60 - 9 * s.w) * dt; s.yaw += s.w * dt;
        s.g.rotation.set(0, s.yaw + Math.sin(t * 0.7 + i) * 0.025, s.a + Math.sin(t * 1.1 + i * 2) * 0.007); s.g.scale.setScalar(Math.max(0.001, back(s.grow) * SIZE)); s.g.visible = s.grow > 0;
      });
    },
  };
  return S;
}

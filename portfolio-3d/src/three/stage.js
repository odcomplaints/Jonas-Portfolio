import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltf = new GLTFLoader(), texl = new THREE.TextureLoader();
const cache = {};
export const loadModel = (u) => (cache[u] ??= fetchModel(u));
async function fetchModel(u) {
  const url = import.meta.env.BASE_URL + 'models/' + u;
  // Manche Vorschau-Server liefern keine .glb-Dateien aus, dort liegt dasselbe Modell als Text (npm run build:preview).
  if (import.meta.env.MODE !== 'preview') return prepare((await gltf.loadAsync(url)).scene);
  const { data } = await (await fetch(url.replace('.glb', '.json'))).json();
  return prepare((await gltf.parseAsync(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer, '')).scene);
}
/** Gegenstände, die um ihre Mitte statt um ihre Standfläche wachsen (hängen an der Wand). */
const MID = ['bar', 'poster', 'photo0', 'photo1', 'photo2'];
export const GROUPS = ['rug', 'desk', 'monitor', 'laptop', 'keyboard', 'tattoo', 'ink', 'camera', 'cup', 'arcade', 'pi', 'bar', 'poster', 'photo0', 'photo1', 'photo2', 'chair', 'can'];
/** Verkleinerte Koordinaten auspacken und jedem Punkt den Drehpunkt seines Gegenstands geben. */
function prepare(scene) {
  scene.updateMatrixWorld(true); const v = new THREE.Vector3(), box = {}, list = [];
  scene.traverse((m) => m.isMesh && list.push(m));
  for (const m of list) {
    const p = m.geometry.attributes.position, g = m.geometry.attributes._grp, out = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(out, i * 3); if (g) (box[Math.round(g.getX(i))] ??= new THREE.Box3()).expandByPoint(v); }
    m.geometry.setAttribute('position', new THREE.BufferAttribute(out, 3)); m.geometry.boundingSphere = null; m.geometry.boundingBox = null;
  }
  const room = scene.getObjectByName('room_a'), piv = {};
  for (const k in box) { piv[k] = box[k].getCenter(new THREE.Vector3()); if (!room || !MID.includes(GROUPS[k])) piv[k].y = box[k].min.y; }
  for (const m of list) {
    m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); m.updateMatrix();
    const g = m.geometry.attributes._grp; if (!g) continue; const a = new Float32Array(g.count * 3);
    for (let i = 0; i < g.count; i++) piv[Math.round(g.getX(i))].toArray(a, i * 3); m.geometry.setAttribute('_piv', new THREE.BufferAttribute(a, 3));
  }
  scene.userData.piv = piv; return scene;
}
/** Welcher Gegenstand liegt unter dem Mauszeiger? Gibt die Nummer oder -1 zurück. */
const ray = new THREE.Raycaster();
export function pick(st, meshes, x, y) {
  ray.setFromCamera({ x, y: -y }, st.camera); const h = ray.intersectObjects(meshes, false)[0];
  return h ? { g: Math.round(h.object.geometry.attributes._grp.getX(h.face.a)), d: h.distance, ray: ray.ray } : { g: -1, d: 99, ray: ray.ray };
}
export const loadTexture = (u) => texl.loadAsync(import.meta.env.BASE_URL + 'models/' + u).then((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });

/** Licht für die Figur, passend zum gebackenen Licht der Räume. */
export function figureLights(scene, k = 1) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a79c', 2.3 * k));
  const key = new THREE.DirectionalLight('#fff1e6', 1.9 * k); key.position.set(-3, 4, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.7 * k); rim.position.set(3, 3, -3); scene.add(rim);
}

/**
 * Material für gebackene Räume. Jeder Punkt kennt den Drehpunkt und die Nummer seines Gegenstands,
 * deshalb können einzelne Dinge aufpoppen, hereinfallen und auf Klicks reagieren.
 */
/** bend: { decl, code } verbiegt 'transformed', bevor die Gruppe springt oder wackelt. */
export function propMaterial(map, u, o = {}, bend = { decl: '', code: '' }) {
  const m = new THREE.MeshBasicMaterial({ map, toneMapped: false, ...o });
  m.customProgramCacheKey = () => 'prop' + bend.code; // sonst teilen sich alle dasselbe Programm
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 _piv; attribute float _grp; uniform float uIn, uGap, uDrop, uHot, uHit, uTime; ${bend.decl}
      float back(float x){ x=clamp(x,0.,1.); float c=1.9; float y=x-1.; return 1.+(c+1.)*y*y*y+c*y*y; }`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; ${bend.code}
      float q=(uIn-_grp*uGap)/.75; vec3 r=transformed-_piv;
      if(uDrop>.5){ float d=clamp(q,0.,1.); float h=1.-d; float fall=d<.62?1.-pow(d/.62,2.):.09*sin((d-.62)/.38*3.1416)*(1.-d)*2.6;
        float sq=d>.62?sin((d-.62)/.38*6.283)*.07*(1.-d)*2.6:0.; r.y*=1.-sq; r.xz*=1.+sq*.6; float a=fall*.5*(mod(_grp,2.)*2.-1.); if(d<.62){ float c=cos(a),s2=sin(a); r.xy=mat2(c,-s2,s2,c)*r.xy; }
        r*=smoothstep(0.,.12,d); transformed=_piv+r; transformed.y+=fall*2.6; }
      else r*=max(.0001,back(q)), transformed=_piv+r;
      if(abs(_grp-uHot)<.5){ vec3 k=transformed-_piv; float w=sin(uHit*16.)*exp(-uHit*4.2); k.y*=1.+w*.10; k.xz*=1.-w*.06; float a=w*.05,c=cos(a),s2=sin(a); k.xy=mat2(c,-s2,s2,c)*k.xy; transformed=_piv+k; }`);
  };
  return m;
}
export const propUniforms = (drop = 0, gap = 0.075) => ({ uIn: { value: 0 }, uGap: { value: gap }, uDrop: { value: drop }, uHot: { value: -9 }, uHit: { value: 9 }, uTime: { value: 0 } });

/** Bildschirm, der auf einer 2D-Leinwand gezeichnet wird. */
export function screen(w, h, draw, fps = 12) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let last = -1;
  return { tex: t, tick(s) { const f = Math.floor(s * fps); if (f === last) return; last = f; draw(g, w, h, f); t.needsUpdate = true; } };
}

/** Eine Leinwand pro Abschnitt; rechnet nur, solange sie zu sehen ist. */
export class Stage {
  constructor(el, { fov = 27, watch = true } = {}) {
    this.el = el;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0, 0);
    el.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
    this.visible = true; this.ready = false; this.pointer = { x: 0, y: 0 }; this.sway = { x: 0, y: 0 };
    if (watch) new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { rootMargin: '10%' }).observe(el);
    new ResizeObserver(() => this.resize()).observe(el);
  }
  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    // Auf sehr großen Bildschirmen (Ultrawide, 4K) die Pixelzahl deckeln, damit alles flüssig bleibt
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 821 ? 2 : 1.75, Math.max(1, Math.sqrt(5.2e6 / (w * h)))));
    this.renderer.setSize(w, h, false);
    this.w = w; this.h = h; this.camera.aspect = w / h;
    // Breite, in der die Szene komponiert wird: auf Ultrawide rücken Text und Szene zusammen
    this.cw = Math.min(w, h * 1.95);
    this.frame?.(w, h); this.camera.updateProjectionMatrix();
  }
  render(t, dt) {
    if (!this.visible || !this.ready) return;
    const k = Math.min(1, dt * 4); this.sway.x += (this.pointer.x - this.sway.x) * k; this.sway.y += (this.pointer.y - this.sway.y) * k;
    this.update?.(t, dt); this.draw ? this.draw() : this.renderer.render(this.scene, this.camera);
  }
}

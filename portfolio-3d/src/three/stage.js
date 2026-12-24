import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltf = new GLTFLoader(), texl = new THREE.TextureLoader();
export async function loadModel(u) {
  const url = import.meta.env.BASE_URL + 'models/' + u;
  // Manche Vorschau-Server liefern keine .glb-Dateien aus, dort liegt dasselbe Modell als Text (npm run build:preview).
  if (import.meta.env.MODE !== 'preview') return (await gltf.loadAsync(url)).scene;
  const { data } = await (await fetch(url.replace('.glb', '.json'))).json();
  return (await gltf.parseAsync(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer, '')).scene;
}
export const loadTexture = (u) => texl.loadAsync(import.meta.env.BASE_URL + 'models/' + u).then((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });

/** Licht für die Figur, passend zum gebackenen Licht der Räume. */
export function figureLights(scene, k = 1) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a79c', 2.3 * k));
  const key = new THREE.DirectionalLight('#fff1e6', 1.9 * k); key.position.set(-3, 4, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.7 * k); rim.position.set(3, 3, -3); scene.add(rim);
}

/** Eine Leinwand pro Abschnitt; rechnet nur, solange sie zu sehen ist. */
export class Stage {
  constructor(el, { fov = 27 } = {}) {
    this.el = el;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0, 0);
    el.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
    this.visible = true; this.ready = false; this.pointer = { x: 0, y: 0 };
    new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { rootMargin: '10%' }).observe(el);
    new ResizeObserver(() => this.resize()).observe(el);
  }
  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
    this.w = w; this.h = h; this.camera.aspect = w / h;
    this.frame?.(w, h); this.camera.updateProjectionMatrix(); this.dirty = true;
  }
  render(t, dt) {
    if (!this.visible || !this.ready) return;
    this.update?.(t, dt); this.renderer.render(this.scene, this.camera);
  }
}

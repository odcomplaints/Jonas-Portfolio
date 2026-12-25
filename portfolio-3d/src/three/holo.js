import * as THREE from 'three';
import { Stage, figureLights } from './stage.js';
import { Figure, POSES, blendPose } from './figure.js';

export const HOT = new THREE.Color('#ff8f7e');
export function createHolo(el) {
  const st = new Stage(el, { fov: 24 }), { scene, camera: cam, renderer } = st;
  renderer.localClippingEnabled = true;
  figureLights(scene);
  const fig = (st.fig = new Figure()); fig.hologram(HOT); fig.root.visible = false; scene.add(fig.root);
  st.standAt = new THREE.Vector3(0, 0.16, 0);
  const U = { time: { value: 0 }, hot: { value: HOT }, on: { value: 0 }, ping: { value: 9 } };
  // Boden mit Raster, leicht gewölbt wie eine Schüssel
  const fg = new THREE.PlaneGeometry(40, 26, 80, 52);
  const floor = new THREE.Mesh(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec2 p;void main(){p=(modelMatrix*vec4(position,1.)).xz;float d=length(p);gl_Position=projectionMatrix*viewMatrix*vec4(p.x,pow(max(0.,d-2.),2.)*.02,p.y,1.);}',
    fragmentShader: `uniform vec3 hot;uniform float time,on,ping;varying vec2 p;void main(){vec2 q=p*1.15,g=abs(fract(q-.5)-.5)/fwidth(q);float l=1.-min(min(g.x,g.y),1.);
      vec2 c=abs(fract(q-.5)-.5);float dot_=smoothstep(.045,.02,length(c));float d=length(p);float fade=smoothstep(11.,.8,d);
      float ring=smoothstep(.16,0.,abs(d-mod(time*1.1,9.)))*.35;float pg=smoothstep(.5,0.,abs(d-ping*7.))*exp(-ping*1.4);float sh=smoothstep(1.35,.55,d);
      gl_FragColor=vec4(mix(hot,vec3(.1,0.,0.),sh),max((l*(.12+.16*on+pg*.8)+dot_*(.4+.45*on+pg)+ring*l+pg*.12)*fade,sh*.5));}` }));
  floor.rotation.x = -Math.PI / 2; floor.frustumCulled = false; floor.renderOrder = -2; scene.add(floor);
  // Podest
  const ped = new THREE.Group(); scene.add(ped);
  const dark = new THREE.MeshStandardMaterial({ color: '#3b0b0b', roughness: 0.45 });
  const prof = [[0, 0.15], [0.5, 0.15], [0.53, 0.135], [0.53, 0.1], [0.55, 0.085], [0.55, 0.055], [0.58, 0.04], [0.58, 0], [0, 0]].map((p) => new THREE.Vector2(...p)).reverse();
  ped.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 72), dark));
  const glow = new THREE.MeshBasicMaterial({ color: HOT, toneMapped: false, transparent: true });
  for (const [r, y, w] of [[0.485, 0.152, 0.009], [0.536, 0.093, 0.004], [0.566, 0.047, 0.004]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 96), glow); t.rotation.x = Math.PI / 2; t.position.y = y; ped.add(t); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 64), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 hot;uniform float on,time,ping;varying vec2 u;void main(){float d=length(u);float r=smoothstep(.03,0.,abs(d-fract(time*.45)*.5))*.5;gl_FragColor=vec4(hot,on*(.6*(1.-d*1.7)+r)+exp(-ping*3.)*.6);}' }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.156; ped.add(disc);
  // Lichtkegel
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.48, 1.1, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 hot;uniform float on,time;varying vec2 u;void main(){float s=.5+.5*sin(u.x*75.+time*.8);gl_FragColor=vec4(hot,on*pow(1.-u.y,2.)*(.16+.12*s*s));}' }));
  beam.position.y = 0.7; beam.renderOrder = 3; scene.add(beam);
  // Suchrahmen: vier Winkel, die mit der Scan-Linie nach oben wandern
  const frame = new THREE.Group(), fm = new THREE.MeshBasicMaterial({ color: HOT, transparent: true, toneMapped: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { for (const [w, d, ox, oz] of [[0.1, 0.007, -0.05, 0], [0.007, 0.1, 0, -0.05]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.007, d), fm); b.position.set(x * (0.44 + ox), 0, z * (0.34 + oz)); frame.add(b); } }
  scene.add(frame);
  // Staub und aufsteigende Funken
  const pts = (n, f, size, o) => { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set(f(), i * 3); const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: HOT, size, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return p; };
  const dust = pts(150, () => { const a = Math.random() * 6.28, r = 0.7 + Math.random() * 5; return [Math.cos(a) * r * 1.5, Math.random() * 3, Math.sin(a) * r * 0.7 - 0.6]; }, 0.018, 0.55);
  const sparks = pts(46, () => { const a = Math.random() * 6.28, r = Math.random() * 0.46; return [Math.cos(a) * r, Math.random() * 1.7, Math.sin(a) * r]; }, 0.016, 0.9);

  st.scan = 0; st.s = 0; st.done = 0;
  st.ping = () => { U.ping.value = 0; };
  st.yaw = (s) => Math.sin(Math.min(1, Math.max(0, (s - 0.95) / 1.75)) * Math.PI * 2) * 0.42 + st.sway.x * 0.12;
  st.frame = (w, h) => { const m = w < 821; st.z = m ? 7.9 : 5.6; st.vw = 0; };
  // Ist der Lebenslauf offen, rückt die Figur zur Seite (Handy: nach oben). Gleiche Strecke wie --cvs in style.css.
  st.aside = false; let away = 0;
  const shift = (dt) => {
    const { w, h } = st, m = w < 821, a = st.aside ? 1 : 0; if (st.vw === w && away === a) return;
    st.vw = w; away = Math.abs(a - away) < 0.002 ? a : away + (a - away) * Math.min(1, dt * 6);
    cam.setViewOffset(w, h, m ? 0 : away * Math.max(0, Math.min(w * 0.5 - h * 0.27, w * 0.25)), m ? h * (0.012 + away * 0.13) : -h * 0.02, w, h);
  };
  st.place = () => { cam.position.set(st.sway.x * 0.35, 1.62 - st.sway.y * 0.15, st.z); cam.lookAt(0, 0.98, 0); };
  st.update = (t, dt) => {
    shift(dt); st.place(); U.time.value = t; U.ping.value += dt; U.on.value += ((st.s > 0.6 ? 1 : 0) - U.on.value) * Math.min(1, dt * 3);
    const land = U.ping.value; ped.position.y = -Math.sin(Math.min(1, land * 3.2) * Math.PI) * 0.035;
    fig.root.visible = st.s >= 1; st.done += ((st.scan >= 1 ? 1 : 0) - st.done) * Math.min(1, dt * 5);
    fig.root.position.copy(st.standAt); fig.root.rotation.y = st.yaw(st.s);
    fig.pose = blendPose(POSES.stand, POSES.proud, st.done);
    fig.look.x = st.sway.x * 0.45; fig.look.y = st.sway.y * 0.2; fig.holo.flash.value *= Math.exp(-dt * 4);
    fig.tick(t, dt); fig.scan(st.scan, t);
    const act = st.scan > 0 && st.scan < 1; frame.position.y = 0.16 + fig.level; fm.opacity += ((act ? 1 : 0) - fm.opacity) * Math.min(1, dt * 8); frame.visible = fm.opacity > 0.02; frame.rotation.y = Math.sin(t * 0.7) * 0.05; frame.scale.setScalar(1 + Math.sin(t * 3) * 0.015);
    dust.position.y = Math.sin(t * 0.25) * 0.15; dust.rotation.y = t * 0.02;
    const a = sparks.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * (0.18 + (i % 5) * 0.06); if (y > 1.9) y = 0.16; a.setY(i, y); } a.needsUpdate = true; sparks.material.opacity = 0.9 * U.on.value;
  };
  st.flash = () => (fig.holo.flash.value = 1);
  st.ready = true; st.resize(); st.place(); el.classList.add('on');
  return st;
}

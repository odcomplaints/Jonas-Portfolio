import * as THREE from 'three';
import { Stage, figureLights } from './stage.js';
import { Figure } from './figure.js';

const HOT = new THREE.Color('#ff8f7e');
export function createHolo(el) {
  const st = new Stage(el, { fov: 24 }), { scene, camera: cam, renderer } = st;
  renderer.localClippingEnabled = true;
  figureLights(scene, 0.92);
  const fig = (st.fig = new Figure()), rig = new THREE.Group(); rig.position.y = 0.16; rig.add(fig.root); scene.add(rig);
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  fig.materials.forEach((m) => (m.clippingPlanes = [clip])); fig.root.traverse((m) => { if (m.isMesh) m.material.clippingPlanes = [clip]; });
  const U = { level: { value: 0 }, time: { value: 0 }, hot: { value: HOT } };
  fig.overlay(new THREE.ShaderMaterial({
    uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: true,
    vertexShader: 'varying vec3 vN,vV;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;vec4 m=viewMatrix*w;vV=-m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float level,time;uniform vec3 hot;varying vec3 vN,vV;varying float vY;
      void main(){ if(vY>level) discard; float f=1.-abs(dot(normalize(vN),normalize(vV)));
        float line=.5+.5*sin(vY*420.-time*5.); float a=.10+pow(f,2.2)*1.05+line*.13*(.4+f);
        float edge=smoothstep(.035,0.,level-vY); a+=edge*1.3; a*=.94+.06*sin(time*23.+vY*9.);
        gl_FragColor=vec4(mix(hot,vec3(1.,.93,.88),clamp(pow(f,4.)+edge,0.,1.)),clamp(a,0.,1.)); }`,
  }));
  // Boden mit Raster
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { hot: U.hot, time: U.time },
    vertexShader: 'varying vec2 p;void main(){p=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,0.,p.y,1.);}',
    fragmentShader: `uniform vec3 hot;uniform float time;varying vec2 p;void main(){vec2 q=p*1.15,g=abs(fract(q-.5)-.5)/fwidth(q);float l=1.-min(min(g.x,g.y),1.);
      vec2 c=abs(fract(q-.5)-.5);float dot_=smoothstep(.045,.02,length(c));float d=length(p);float fade=smoothstep(9.,.8,d);
      float ring=smoothstep(.12,0.,abs(d-mod(time*1.1,9.)))*.35;float sh=smoothstep(1.35,.55,d);
      gl_FragColor=vec4(mix(hot,vec3(.1,0.,0.),sh),max((l*.26+dot_*.8+ring*l)*fade,sh*.5));}` }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2; scene.add(floor);
  // Podest
  const dark = new THREE.MeshStandardMaterial({ color: '#3b0b0b', roughness: 0.45 });
  const prof = [[0, 0.15], [0.5, 0.15], [0.53, 0.135], [0.53, 0.1], [0.55, 0.085], [0.55, 0.055], [0.58, 0.04], [0.58, 0], [0, 0]].map((p) => new THREE.Vector2(...p)).reverse();
  scene.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 72), dark));
  const glow = new THREE.MeshBasicMaterial({ color: HOT, toneMapped: false });
  for (const [r, y, w] of [[0.485, 0.152, 0.009], [0.536, 0.093, 0.004], [0.566, 0.047, 0.004]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 96), glow); t.rotation.x = Math.PI / 2; t.position.y = y; scene.add(t); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 64), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, uniforms: { hot: U.hot }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 hot;varying vec2 u;void main(){gl_FragColor=vec4(hot,.6*(1.-length(u)*1.7));}' }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.156; scene.add(disc);
  // Lichtkegel
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.48, 1.1, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { hot: U.hot, k: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 hot;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(hot,k*pow(1.-u.y,2.)*(.2+.05*sin(u.x*90.)));}' }));
  beam.position.y = 0.7; beam.renderOrder = 3; scene.add(beam);
  // Staub
  const n = 90, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 0.7 + Math.random() * 3.2; pos.set([Math.cos(a) * r, Math.random() * 3, Math.sin(a) * r - 0.6], i * 3); }
  const pg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: HOT, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);

  st.scan = 0; st.turn = 0; const s = { x: 0, y: 0 };
  st.frame = (w, h) => { const m = w < 821; st.z = m ? 7.9 : 5.6; cam.setViewOffset(w, h, 0, m ? h * 0.035 : -h * 0.02, w, h); };
  st.update = (t, dt) => {
    s.x += (st.pointer.x - s.x) * Math.min(1, dt * 4); s.y += (st.pointer.y - s.y) * Math.min(1, dt * 4);
    cam.position.set(s.x * 0.35, 1.62 - s.y * 0.15, st.z); cam.lookAt(0, 0.98, 0);
    const lvl = 0.12 + st.scan * 1.72; U.level.value = lvl; clip.constant = -lvl; U.time.value = t;
    fig.root.rotation.y = Math.sin(st.turn * Math.PI * 2) * 0.32 + s.x * 0.12; fig.look.x = s.x * 0.45; fig.look.y = s.y * 0.2;
    fig.tick(t, dt); dust.position.y = Math.sin(t * 0.25) * 0.15; dust.rotation.y = t * 0.02;
  };
  st.ready = true; st.resize(); el.classList.add('on');
  return st;
}

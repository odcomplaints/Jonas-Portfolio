import * as THREE from 'three';
import { propMaterial } from './stage.js';

/**
 * Die Post-it-Wand über dem Schreibtisch. Alles entsteht hier im Code: Zettel und Kritzeleien werden
 * auf eine Leinwand gezeichnet, jeder Zettel ist ein leicht gewölbtes Blatt, das nur oben klebt.
 * Ein Klick löst einen Zettel ab, die anderen flattern wie im Windstoß, kurz danach klebt er wieder.
 */
const WALL = -1.32, CELL = 256, COLS = 8, PAD = 1.35, FONT = '"Permanent Marker"';
const C = { cream: '#fbf1e2', rose: '#ffd3c9', coral: '#ff9c8a', red: '#e5322d', grey: '#cdc4bb', black: '#1f1d1f' };
const INK = { cream: '#1d1b1d', rose: '#1d1b1d', coral: '#1d1b1d', grey: '#1d1b1d', red: '#fff6ec', black: '#fff1e4' };

/* ---------- Kritzeleien (Koordinaten von 0 bis 100) ---------- */
const word = (...rows) => (g) => rows.forEach((r, i) => { let s = 60; g.font = `${s}px ${FONT}`; s = Math.min(rows.length > 1 ? 40 : 52, (s * 84) / g.measureText(r).width); g.font = `${s}px ${FONT}`; g.fillText(r, 50, 52 + (i - (rows.length - 1) / 2) * 37); });
const path = (d, fill) => (g) => { const p = new Path2D(d); fill ? g.fill(p) : g.stroke(p); };
const all = (...f) => (g, a) => f.forEach((x) => x(g, a));
const accent = (f) => (g, a) => { g.save(); g.strokeStyle = g.fillStyle = a; f(g, a); g.restore(); };
const dot = (x, y, r) => (g) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const D = {
  why: word('WHY?'), what: word('WHAT?'), how: word('HOW?'), wow: word('WOW!'), user: word('USER'), test: word('TEST'), yes: word('YES!'), v2: word('V2'), less: word('LESS', 'IS MORE'), next: word('NEXT'),
  smile: all(path('M50 14C27 13 13 30 14 51s17 36 37 35 36-16 35-37S71 14 47 15M34 60c7 13 25 13 33-1'), dot(37, 41, 5), dot(64, 41, 5)),
  bulb: all(path('M39 66C39 54 26 51 27 36 28 22 38 14 51 14s23 9 22 23c-1 14-13 17-13 29ZM41 76h18M44 86h12'), accent(path('M50 60V44M42 38l8 7 8-7'))),
  heart: accent(path('M50 84C22 64 13 48 18 33c5-15 24-15 32 1 8-16 27-16 32-1 5 15-4 31-32 51Z', true)),
  phone: all(path('M31 11h38c4 0 6 2 6 6v66c0 4-2 6-6 6H31c-4 0-6-2-6-6V17c0-4 2-6 6-6ZM37 52h26M37 63h17'), accent(path('M36 24h28v17H36ZM42 77h16'))),
  web: all(path('M11 19h78v62H11ZM11 34h78M21 47h26M21 58h26M21 69h16'), accent(path('M57 45h23v26H57ZM57 71l23-26'))),
  flow: all(path('M10 14h30v22H10ZM60 14h30v22H60ZM60 64h30v22H60Z'), accent(path('M42 25h14M50 19l7 6-7 6M75 38v20M68 52l7 7 7-7M58 75H25V40'))),
  curve: all(path('M12 12v76h76'), accent(path('M18 62c9-34 18-31 25-9s13 21 20-3 11-26 22-28')), dot(43, 53, 5), dot(66, 46, 5)),
  eye: all(path('M10 50c17-31 63-31 80 0-17 31-63 31-80 0Z'), accent(dot(50, 50, 13))),
  cursor: path('M28 13v64l16-15 11 25 12-5-11-25 22-2Z', true),
  star: accent(path('M50 10l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 40l29-3Z', true)),
  loop: all(path('M80 40C73 18 41 11 24 30M20 60c7 22 39 29 56 10'), accent(path('M24 12v19h19M76 88V69H57'))),
  bolt: accent(path('M59 8 23 56h23l-7 37 38-51H53Z', true)),
  votes: all(path('M16 24h48M16 41h62M16 58h38'), accent(all(dot(25, 80, 8), dot(47, 80, 8), dot(69, 80, 8)))),
  grid: all(path('M12 14h76v72H12ZM12 50h76M37 14v72M63 14v72'), accent(path('M43 59h14v18H43ZM18 23l13 18M31 23 18 41'))),
  check: all(path('M14 15h17v17H14ZM14 42h17v17H14ZM14 69h17v17H14ZM44 24h42M44 51h34M44 78h39'), accent(path('M17 21l7 7 13-19M17 48l7 7 13-19'))),
  arrow: accent(path('M10 54C28 31 47 73 82 45M62 32l22 12-9 24')),
  people: all(path('M18 84c0-22 8-29 18-29s18 7 18 29'), dot(36, 38, 11), accent(all(path('M60 58c12-4 23 4 23 26'), dot(66, 40, 9)))),
  lens: all(path('M43 14c-39 1-39 57 0 57s39-56 0-57Z'), accent(path('M64 65l23 23'))),
  pen: all(path('M20 81l6-23 40-43 17 16-41 43ZM57 25l17 16'), accent(path('M46 88h42'))),
};
/* Die Landschaft: Motiv, Farbe, Mitte auf der Wand, Drehung in Grad, Größe. Spätere Zettel liegen weiter vorne. */
const S = 0.165;
const NOTES = [
  // Drei Gruppen mit schwarzen Überschriften
  ['why', 'black', -0.49, 2.37, -3], ['people', 'cream', -0.57, 2.19, 2], ['eye', 'rose', -0.4, 2.185, -4], ['user', 'coral', -0.565, 2.015, -3], ['curve', 'cream', -0.395, 2.005, 3], ['heart', 'rose', -0.48, 1.835, 5],
  ['what', 'black', -0.09, 2.4, 2], ['bulb', 'coral', -0.18, 2.215, -2], ['web', 'cream', -0.005, 2.225, 3], ['votes', 'grey', -0.18, 2.04, 4], ['wow', 'red', -0.01, 2.045, -4], ['grid', 'cream', -0.19, 1.865, -3], ['pen', 'rose', -0.015, 1.865, 2],
  ['how', 'black', 0.33, 2.38, -2], ['phone', 'cream', 0.225, 2.2, 3], ['flow', 'rose', 0.4, 2.195, -3], ['loop', 'grey', 0.225, 2.02, -4], ['test', 'coral', 0.4, 2.015, 4], ['check', 'cream', 0.24, 1.84, 2], ['smile', 'rose', 0.415, 1.84, -5],
  // Nachzügler, die über den Rand hinausgehen
  ['arrow', 'red', -0.285, 2.32, 9, 0.12], ['star', 'cream', 0.555, 2.31, 8, 0.13], ['bolt', 'black', 0.575, 2.1, -7, 0.13], ['lens', 'grey', -0.72, 2.3, -8, 0.13], ['yes', 'red', 0.545, 1.93, 7, 0.125], ['cursor', 'coral', 0.13, 2.41, 7, 0.115], ['next', 'grey', -0.71, 2.1, 7, 0.13], ['v2', 'red', -0.3, 1.77, -8, 0.115],
];

function atlas() {
  const rows = Math.ceil(NOTES.length / COLS), c = document.createElement('canvas'); c.width = COLS * CELL; c.height = rows * CELL; const g = c.getContext('2d');
  NOTES.forEach(([m, col], i) => {
    g.save(); g.translate((i % COLS) * CELL, Math.floor(i / COLS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.fillStyle = C[col]; g.fillRect(0, 0, CELL, CELL);
    // Licht: oben im Schatten des Klebestreifens, die gewölbte Mitte heller, unten dunkler
    const dark = col === 'black', l = g.createLinearGradient(0, 0, 0, CELL); l.addColorStop(0, 'rgba(60,20,10,.10)'); l.addColorStop(0.2, 'rgba(60,20,10,.02)'); l.addColorStop(0.62, `rgba(255,255,255,${dark ? 0.07 : 0.2})`); l.addColorStop(1, 'rgba(60,20,10,.13)'); g.fillStyle = l; g.fillRect(0, 0, CELL, CELL);
    g.translate(CELL * 0.09, CELL * 0.1); g.scale((CELL * 0.82) / 100, (CELL * 0.82) / 100); g.lineWidth = 6.5; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = g.fillStyle = INK[col];
    D[m](g, col === 'red' ? '#1d1b1d' : dark ? '#ff6a58' : C.red); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, rows };
}
function shadow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), w = 128 / PAD, o = (128 - w) / 2;
  // Nur der Schatten, das Rechteck selbst liegt außerhalb; unten steht das Blatt weiter ab
  g.shadowOffsetX = 1000; g.shadowColor = 'rgba(70,35,28,.42)'; g.shadowBlur = 13; g.shadowOffsetY = 5; g.fillRect(o - 1000, o + 2, w, w - 2);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}

const DECL = 'attribute vec4 _nt; uniform vec3 uAt; uniform float uAge, uPick;';
/* _nt: Höhe von oben (0..1), Zufallszahl, Nummer, 1 = Schatten */
const CODE = `{ float late=uAge-distance(_piv.xy,uAt.xy)*.55, gust=late>0.?sin(late*15.)*exp(-late*2.6):0.;
  float up=_nt.x*_nt.x*(.005*sin(uTime*1.25+_nt.y*20.)+.034*uAt.z*max(gust,-.08));
  if(_nt.w<.5) transformed.z+=up;
  if(abs(_nt.z-uPick)<.5){ float f=max(0.,uAge-.1), gone=step(1.05,uAge), back1=clamp((uAge-1.9)/.28,0.,1.);
    if(_nt.w<.5&&gone<.5){ float a=sin(f*7.)*.55*min(1.,f*3.); vec2 q=transformed.xy-_piv.xy; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; transformed.xy=_piv.xy+q; transformed.x+=sin(f*7.)*.07; transformed.y-=1.1*f*f+.12*f; transformed.z+=.05*min(1.,uAge*9.)+.02*sin(f*9.); }
    else transformed=_piv+(transformed-_piv)*(_nt.w>.5&&uAge<.1?1.:gone*back1*(1.+.35*sin(back1*3.1416))); } }`;

/** group: Nummer in GROUPS. Gibt { meshes, hit(punkt, ablösen), update(dt) } zurück. */
export async function createNotes(U, group) {
  await document.fonts.load(`40px ${FONT}`, 'WHY?').catch(() => {});
  const { t, rows } = atlas(), u = { ...U, uAt: { value: new THREE.Vector3() }, uAge: { value: 99 }, uPick: { value: -9 } }, n = NOTES.length;
  const build = (dark) => {
    const P = [], T = [], G = [], V = [], N = [], I = [], X = dark ? 1 : 5, Y = dark ? 1 : 7;
    NOTES.forEach(([, , x, y, deg, s = S], i) => {
      const a = THREE.MathUtils.degToRad(deg), ca = Math.cos(a), sa = Math.sin(a), k = dark ? s * PAD : s, z = WALL + (dark ? 0.0015 : 0.003) + i * 0.0016, base = P.length / 3, curl = 0.7 + ((i * 37) % 10) / 14, side = i % 2 ? 1 : -1;
      for (let r = 0; r <= Y; r++) for (let c = 0; c <= X; c++) {
        const p = c / X, v = r / Y, dx = (p - 0.5) * k, dy = (0.5 - v) * k;
        // Unten hebt sich das Blatt ab, eine Ecke etwas mehr
        const lift = dark ? 0 : v ** 2.4 * 0.017 * curl + v ** 3 * Math.max(0, (p - 0.5) * 2 * side) ** 1.6 * 0.02 * curl;
        P.push(x + dx * ca - dy * sa, y + dx * sa + dy * ca, z + lift); T.push(dark ? p : ((i % COLS) + 0.012 + p * 0.976) / COLS, dark ? v : (Math.floor(i / COLS) + 0.012 + v * 0.976) / rows);
        G.push(group - 0.3 + (i / n) * 0.6); V.push(x, y, z); N.push(v, (i * 0.618) % 1, i, dark ? 1 : 0);
      }
      for (let r = 0; r < Y; r++) for (let c = 0; c < X; c++) { const q = base + r * (X + 1) + c, w = q + X + 1; I.push(q, w, q + 1, q + 1, w, w + 1); }
    });
    const g = new THREE.BufferGeometry(); g.setIndex(I); for (const [k, a, s] of [['position', P, 3], ['uv', T, 2], ['_grp', G, 1], ['_piv', V, 3], ['_nt', N, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
    const m = new THREE.Mesh(g, propMaterial(dark ? shadow() : t, u, dark ? { transparent: true, depthWrite: false } : { side: THREE.DoubleSide }, { decl: DECL, code: CODE })); m.frustumCulled = false; return m;
  };
  const paper = build(false), shade = build(true);
  return {
    paper, shade,
    hit(p, peel = true) {
      const busy = u.uPick.value >= 0 && u.uAge.value < 2.2; if (busy) return; let best = -9, d = 9;
      NOTES.forEach(([, , x, y, , s = S], i) => { const q = Math.max(Math.abs(p.x - x), Math.abs(p.y - y)); if (q < s * 0.56 && i > best) best = i; d = Math.min(d, q); });
      u.uAt.value.set(p.x, p.y, peel ? 1 : 0.45); u.uAge.value = 0; u.uPick.value = peel ? best : -9;
    },
    update(dt) { u.uAge.value += dt; },
  };
}

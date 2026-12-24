// Der gesamte Ton entsteht live im Browser: ein kleines Lo-Fi-Stück und alle Effekte, keine Audiodateien.
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const BPM = 76, STEP = 60 / BPM / 4, SWING = 0.17;
// Vier Takte, zwei Durchgänge mit verschiedener Melodie. Zahlen sind MIDI-Noten.
const CHORDS = [[53, 60, 64, 67, 71], [52, 59, 62, 67, 69], [50, 57, 60, 64, 67], [55, 59, 62, 65, 69]];
const BASS = [[0, 41], [6, 41], [10, 48], [16, 40], [22, 40], [27, 47], [32, 38], [38, 38], [42, 45], [48, 43], [54, 43], [59, 35], [62, 38]];
const TUNE = [
  [[4, 76], [7, 79], [10, 76], [14, 74], [22, 71], [26, 74], [36, 72], [39, 74], [42, 76], [46, 69], [54, 74], [58, 71]],
  [[2, 81], [6, 79], [12, 76], [20, 74], [23, 76], [28, 79], [34, 76], [38, 72], [44, 74], [52, 71], [55, 74], [60, 77]],
];

export class Sound {
  constructor(ctx) {
    this.ctx = ctx; const c = ctx;
    this.out = c.createGain(); this.out.gain.value = 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; lim.release.value = 0.2;
    this.out.connect(lim).connect(c.destination);
    // Raumklang aus ausklingendem Rauschen
    const n = c.sampleRate * 1.7, ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    this.room = c.createConvolver(); this.room.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.32; this.room.connect(wet).connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // Musik läuft durch einen Filter: im Hologramm klingt sie gedämpft
    this.music = c.createGain(); this.music.gain.value = 1.2; this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 5200; this.tone.Q.value = 0.4;
    this.music.connect(this.tone).connect(this.out); const mr = c.createGain(); mr.gain.value = 0.28; this.tone.connect(mr).connect(this.room);
    this.fx = c.createGain(); this.fx.gain.value = 0.9; this.fx.connect(this.out); this.fx.connect(this.room);
    this.pos = 0; this.next = c.currentTime + 0.12; this.crackle(); this.hum();
  }
  env(peak, t, a, d, to = this.fx) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); return g; }
  osc(type, f, t, len, to, f2, glide = len) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide); o.connect(to); o.start(t); o.stop(t + len + 0.05); return o; }
  hiss(t, len, type, f, q, peak, a = 0.002, to = this.fx, f2) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len);
    s.connect(b).connect(this.env(peak, t, a, len, to)); s.start(t, Math.random()); s.stop(t + a + len + 0.05);
  }
  /* ---- Musik ---- */
  keys(n, t, len, v) { const g = this.ctx.createGain(), f = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setTargetAtTime(v * 0.45, t + 0.02, 0.35); g.gain.setTargetAtTime(0, t + len * 0.72, len * 0.09); g.connect(this.music); this.osc('sine', f, t, len, g).detune.value = Math.sin(t) * 7; const h = this.env(v * 0.22, t, 0.004, len * 0.3, this.music); this.osc('sine', f * 3.001, t, len * 0.3, h); this.osc('triangle', f * 1.003, t, len, g); }
  crackle() {
    const c = this.ctx, n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.0016; for (let i = 0; i < 26; i++) { const p = Math.floor(Math.random() * (n - 90)), v = 0.02 + Math.random() * 0.06; for (let k = 0; k < 70; k++) d[p + k] += (Math.random() * 2 - 1) * v * Math.exp(-k / 11); }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(this.music); s.start();
  }
  step(i, t) {
    const bar = Math.floor(i / 16) % 4, q = i % 16, k = i % 64, round = Math.floor(i / 64);
    if (q === 0) CHORDS[bar].forEach((n, j) => this.keys(n, t + j * 0.018, 2.6, 0.052));
    if (q === 10) CHORDS[bar].slice(2).forEach((n, j) => this.keys(n, t + j * 0.01, 0.9, 0.03));
    for (const [p, n] of BASS) if (p === k) { const g = this.env(0.24, t, 0.012, 0.52, this.music); this.osc('sine', hz(n), t, 0.55, g); this.osc('triangle', hz(n), t, 0.3, this.env(0.05, t, 0.01, 0.26, this.music)); }
    if (round > 0) {
      if (q === 0 || q === 7 || q === 10) this.osc('sine', 118, t, 0.26, this.env(q ? 0.3 : 0.46, t, 0.003, 0.24, this.music), 44, 0.09);
      if (q === 4 || q === 12) { this.hiss(t, 0.15, 'bandpass', 1900, 0.7, 0.2, 0.002, this.music); this.osc('triangle', 190, t, 0.1, this.env(0.1, t, 0.002, 0.08, this.music), 140); }
      if (q % 2 === 0) this.hiss(t, q === 14 ? 0.12 : 0.035, 'highpass', 7600, 0.6, q % 4 === 2 ? 0.05 : 0.028, 0.001, this.music);
      if (round % 4 !== 3) for (const [p, n] of TUNE[round % 2]) if (p === k) this.keys(n, t, 0.95, 0.085);
    }
  }
  /** Noten kurz im Voraus planen, damit der Takt auch bei Rucklern hält. */
  tick() { const now = this.ctx.currentTime; if (this.next < now - 0.3) this.next = now + 0.05; while (this.next < now + 0.35) { this.step(this.pos, this.next + (this.pos % 2 ? STEP * SWING : 0)); this.pos++; this.next += STEP; } }
  /* ---- Hologramm ---- */
  hum() {
    const c = this.ctx; this.hg = c.createGain(); this.hg.gain.value = 0; this.hf = c.createBiquadFilter(); this.hf.type = 'lowpass'; this.hf.frequency.value = 300; this.hf.Q.value = 5; this.hf.connect(this.hg).connect(this.out);
    this.ho = [[41, 0], [41, 9], [53, -5], [60, 4]].map(([n, d]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = d; const g = c.createGain(); g.gain.value = 0.25; o.connect(g).connect(this.hf); o.start(); return o; });
  }
  /** on: wie nah am Hologramm (0..1), scan: Fortschritt, move: Scroll-Tempo */
  holo(on, scan, move) { const t = this.ctx.currentTime; this.hg.gain.setTargetAtTime(on * (0.035 + Math.min(1, move) * 0.05), t, 0.12); this.hf.frequency.setTargetAtTime(220 + scan * 1500 + move * 500, t, 0.1); this.tone.frequency.setTargetAtTime(5200 - on * 4300, t, 0.25); }
  /* ---- Effekte ---- */
  play(name, v = 1) {
    const c = this.ctx; if (c.state !== 'running' && !this.offline) return; const t = c.currentTime + 0.005, r = Math.random();
    const one = (type, f, f2, len, p, d = 0, a = 0.004) => this.osc(type, f, t + d, len, this.env(p * v, t + d, a, len), f2);
    ({
      key: () => { this.hiss(t, 0.022, 'bandpass', 2300 + r * 1500, 1.6, 0.2 * v); one('sine', 210 + r * 60, 120, 0.03, 0.07); },
      hover: () => one('sine', 620 + r * 40, 780, 0.06, 0.11),
      click: () => { one('sine', 340, 170, 0.09, 0.2); this.hiss(t, 0.02, 'highpass', 3000, 0.7, 0.08); },
      pop: () => one('sine', 260 + r * 140, 620 + r * 200, 0.09, 0.16),
      creak: () => { one('sawtooth', 128, 92, 0.2, 0.05, 0, 0.05); one('sawtooth', 96, 142, 0.16, 0.045, 0.2, 0.04); this.hiss(t, 0.4, 'bandpass', 700, 1.4, 0.16, 0.1); },
      step: () => { one('sine', 130 + r * 20, 58, 0.1, 0.3); this.hiss(t, 0.05, 'lowpass', 1100, 0.7, 0.12); },
      whoosh: () => this.hiss(t, 0.55, 'bandpass', 380, 0.9, 0.5 * v, 0.16, this.fx, 1900),
      land: () => { one('sine', 150, 42, 0.45, 0.45); [65, 72, 76, 79].forEach((n, i) => one('sine', hz(n), 0, 0.8, 0.055, 0.05 + i * 0.05)); this.hiss(t, 0.3, 'lowpass', 900, 0.7, 0.14); },
      blip: () => { one('square', hz(81), 0, 0.05, 0.022); one('square', hz(88), 0, 0.09, 0.022, 0.07); one('sine', hz(76), 0, 0.3, 0.06); },
      done: () => [72, 76, 79, 83, 88].forEach((n, i) => one('sine', hz(n), 0, 0.7, 0.075, i * 0.06)),
      hey: () => { one('triangle', 330, 520, 0.12, 0.14); one('triangle', 520, 400, 0.2, 0.14, 0.14); },
      thud: () => { one('sine', 105 + r * 30, 44, 0.2, 0.42); this.hiss(t, 0.09, 'lowpass', 700, 0.8, 0.22); },
      paper: () => this.hiss(t, 0.16, 'highpass', 2600, 0.5, 0.17, 0.03),
      buzz: () => { const g = this.env(0.06 * v, t, 0.03, 0.55); const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1500; b.connect(g); this.osc('sawtooth', 112, t, 0.55, b, 118); this.osc('square', 56, t, 0.55, b); },
      shutter: () => { this.hiss(t, 0.02, 'highpass', 3500, 0.8, 0.2); this.hiss(t + 0.09, 0.03, 'highpass', 2200, 0.8, 0.16); one('sawtooth', 210, 260, 0.45, 0.018, 0.16, 0.05); },
      arcade: () => [76, 79, 84, 88].forEach((n, i) => one('square', hz(n), 0, 0.07, 0.07, i * 0.07)),
      open: () => { this.hiss(t, 0.2, 'bandpass', 600, 0.8, 0.1, 0.05, this.fx, 2400); one('sine', hz(72), 0, 0.3, 0.09, 0.05); one('sine', hz(79), 0, 0.4, 0.09, 0.12); },
      close: () => { one('sine', hz(79), 0, 0.2, 0.08); one('sine', hz(72), 0, 0.3, 0.08, 0.08); },
    })[name]?.();
  }
}

/** Ton-Schalter: startet erst nach einem Klick, merkt sich die Wahl, pausiert im Hintergrund. */
export const sound = {
  on: false, core: null, last: {},
  async set(on) {
    this.on = on; try { localStorage.setItem('sound', on ? '1' : '0'); } catch {}
    if (on) { this.core ??= new Sound(new (window.AudioContext || window.webkitAudioContext)()); await this.core.ctx.resume(); if (!this.on) return; this.core.pos = Math.floor(this.core.pos / 16) * 16; }
    if (!this.core) return; const g = this.core.out.gain, t = this.core.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0.85 : 0, t, on ? 0.25 : 0.08);
    clearTimeout(this.off); if (!on) this.off = setTimeout(() => !this.on && this.core.ctx.suspend(), 600);
  },
  /** gap: Mindestabstand gleicher Töne in Sekunden */
  play(n, v = 1, gap = 0.04) { if (!this.on || !this.core || document.hidden) return; const t = performance.now() / 1000; if (t - (this.last[n] ?? -9) < gap) return; this.last[n] = t; this.core.play(n, v); },
  wanted() { try { return localStorage.getItem('sound') === '1'; } catch { return false; } },
};
document.addEventListener('visibilitychange', () => { if (sound.core && sound.on) document.hidden ? sound.core.ctx.suspend() : sound.core.ctx.resume(); });
// Eigener Takt statt Bildrate, damit die Musik unabhängig von der Grafik läuft
setInterval(() => sound.on && sound.core?.ctx.state === 'running' && sound.core.tick(), 90);

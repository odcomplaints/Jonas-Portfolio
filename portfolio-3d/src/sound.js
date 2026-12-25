// Der gesamte Ton entsteht live im Browser: nur Effekte, keine Musik und keine Audiodateien.
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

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
    this.fx = c.createGain(); this.fx.gain.value = 0.9; this.fx.connect(this.out); this.fx.connect(this.room);
    this.hum();
  }
  env(peak, t, a, d, to = this.fx) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); return g; }
  osc(type, f, t, len, to, f2, glide = len) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide); o.connect(to); o.start(t); o.stop(t + len + 0.05); return o; }
  hiss(t, len, type, f, q, peak, a = 0.002, to = this.fx, f2) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len);
    s.connect(b).connect(this.env(peak, t, a, len, to)); s.start(t, Math.random()); s.stop(t + a + len + 0.05);
  }
  /* ---- Hologramm ---- */
  hum() {
    const c = this.ctx; this.hg = c.createGain(); this.hg.gain.value = 0; this.hf = c.createBiquadFilter(); this.hf.type = 'lowpass'; this.hf.frequency.value = 300; this.hf.Q.value = 5; this.hf.connect(this.hg).connect(this.out);
    this.ho = [[41, 0], [41, 9], [53, -5], [60, 4]].map(([n, d]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = d; const g = c.createGain(); g.gain.value = 0.25; o.connect(g).connect(this.hf); o.start(); return o; });
  }
  /** on: wie nah am Hologramm (0..1), scan: Fortschritt, move: Scroll-Tempo */
  holo(on, scan, move) { const t = this.ctx.currentTime; this.hg.gain.setTargetAtTime(on * (0.035 + Math.min(1, move) * 0.05), t, 0.12); this.hf.frequency.setTargetAtTime(220 + scan * 1500 + move * 500, t, 0.1); }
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
      step: () => { one('sine', 130 + r * 20, 58, 0.1, 0.3); this.hiss(t, 0.05, 'lowpass', 1100, 0.7, 0.12 * v); },
      stomp: () => { one('sine', 165, 46, 0.13, 0.4); one('triangle', 90, 50, 0.07, 0.1); this.hiss(t, 0.035, 'bandpass', 1700, 0.8, 0.12 * v); },
      whoosh: () => this.hiss(t, 0.55, 'bandpass', 380, 0.9, 0.5 * v, 0.16, this.fx, 1900),
      land: () => { one('sine', 150, 42, 0.45, 0.45); [65, 72, 76, 79].forEach((n, i) => one('sine', hz(n), 0, 0.8, 0.055, 0.05 + i * 0.05)); this.hiss(t, 0.3, 'lowpass', 900, 0.7, 0.14); },
      blip: () => { one('square', hz(81), 0, 0.05, 0.022); one('square', hz(88), 0, 0.09, 0.022, 0.07); one('sine', hz(76), 0, 0.3, 0.06); },
      done: () => [72, 76, 79, 83, 88].forEach((n, i) => one('sine', hz(n), 0, 0.7, 0.075, i * 0.06)),
      hey: () => { one('triangle', 330, 520, 0.12, 0.14); one('triangle', 520, 400, 0.2, 0.14, 0.14); },
      bounce: () => { one('sine', 190 + r * 20, 74, 0.11, 0.26 * v); this.hiss(t, 0.03, 'lowpass', 1500, 0.8, 0.12 * v); },
      thud: () => { one('sine', 105 + r * 30, 44, 0.2, 0.42); this.hiss(t, 0.09, 'lowpass', 700, 0.8, 0.22 * v); },
      // Hände an der Stange, Zug mit Ausatmen, letzter Zug mit Mühe
      grab: () => { one('triangle', 820, 790, 0.22, 0.07); one('triangle', 1310, 0, 0.12, 0.035); one('sine', 190, 120, 0.08, 0.16); },
      pull: () => { this.hiss(t, 0.5, 'bandpass', 900 + r * 200, 1.2, 0.12, 0.18, this.fx, 520); one('sawtooth', 150 + r * 20, 118, 0.16, 0.018, 0.05, 0.05); },
      strain: () => { this.hiss(t, 0.85, 'bandpass', 760, 1.4, 0.16, 0.4, this.fx, 1250); one('triangle', 150, 205, 0.75, 0.07, 0.05, 0.3); one('sawtooth', 98, 122, 0.6, 0.02, 0.1, 0.2); },
      net: () => { this.hiss(t, 0.2, 'bandpass', 2600, 1.1, 0.3, 0.02, this.fx, 1100); one('triangle', 880, 760, 0.08, 0.05); },
      // Wohnzimmer: Basstest, Lampenschalter, Umschalten, Schuss, Polster
      sub: () => { one('sine', 92, 38, 0.42, 0.62, 0, 0.003); this.hiss(t, 0.02, 'lowpass', 900, 0.7, 0.1); },
      sub2: () => { one('sine', 130, 52, 0.3, 0.5, 0, 0.003); one('triangle', 78, 40, 0.25, 0.12); },
      switch: () => { this.hiss(t, 0.012, 'bandpass', 3200, 1.2, 0.34); one('sine', 420, 240, 0.03, 0.14); this.hiss(t + 0.05, 0.01, 'bandpass', 2100, 1.2, 0.16); },
      zap: () => { this.hiss(t, 0.2, 'highpass', 1800, 0.6, 0.13, 0.005); one('square', 1500, 180, 0.09, 0.025); },
      kick: () => { one('sine', 210, 62, 0.13, 0.5); this.hiss(t, 0.035, 'bandpass', 1300, 0.9, 0.3); },
      scratch: () => { for (const [d, a, b] of [[0, 500, 2600], [0.1, 2300, 420]]) { this.hiss(t + d, 0.1, 'bandpass', a, 3.2, 0.42 * v, 0.015, this.fx, b); one('sawtooth', a / 4, b / 4, 0.09, 0.03, d, 0.012); } },
      dart: () => { one('triangle', 340, 150, 0.06, 0.3); this.hiss(t, 0.03, 'bandpass', 1900, 1.4, 0.3); },
      grind: () => { this.hiss(t, 0.13, 'bandpass', 2700 + r * 900, 5, 0.22 * v, 0.012); this.hiss(t, 0.12, 'bandpass', 900 + r * 200, 2, 0.12 * v, 0.02); one('sawtooth', 310 + r * 50, 280, 0.1, 0.014, 0, 0.02); },
      roll: () => this.hiss(t, 0.2, 'bandpass', 420 + r * 90, 0.9, 0.09 * v, 0.06),
      land2: () => { one('sine', 95, 55, 0.18, 0.25); this.hiss(t, 0.26, 'lowpass', 520, 0.6, 0.22, 0.04); },
      paper: () => this.hiss(t, 0.16, 'highpass', 2600, 0.5, 0.17, 0.03),
      buzz: () => { const g = this.env(0.06 * v, t, 0.03, 0.55); const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1500; b.connect(g); this.osc('sawtooth', 112, t, 0.55, b, 118); this.osc('square', 56, t, 0.55, b); },
      shutter: () => { this.hiss(t, 0.02, 'highpass', 3500, 0.8, 0.2); this.hiss(t + 0.09, 0.03, 'highpass', 2200, 0.8, 0.16); one('sawtooth', 210, 260, 0.45, 0.018, 0.16, 0.05); },
      arcade: () => [76, 79, 84, 88].forEach((n, i) => one('square', hz(n), 0, 0.07, 0.07, i * 0.07)),
      fizz: () => { this.hiss(t, 0.03, 'highpass', 2500, 0.8, 0.3 * v); one('triangle', 900, 420, 0.05, 0.1); this.hiss(t + 0.05, 0.7, 'highpass', 5200, 0.6, 0.12 * v, 0.02); },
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
    if (on) { this.core ??= new Sound(new (window.AudioContext || window.webkitAudioContext)()); await this.core.ctx.resume(); if (!this.on) return; }
    if (!this.core) return; const g = this.core.out.gain, t = this.core.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0.85 : 0, t, on ? 0.25 : 0.08);
    clearTimeout(this.off); if (!on) this.off = setTimeout(() => !this.on && this.core.ctx.suspend(), 600);
  },
  /** gap: Mindestabstand gleicher Töne in Sekunden */
  play(n, v = 1, gap = 0.04) { if (!this.on || !this.core || document.hidden) return; const t = performance.now() / 1000; if (t - (this.last[n] ?? -9) < gap) return; this.last[n] = t; this.core.play(n, v); },
  wanted() { try { return localStorage.getItem('sound') === '1'; } catch { return false; } },
};
document.addEventListener('visibilitychange', () => { if (sound.core && sound.on) document.hidden ? sound.core.ctx.suspend() : sound.core.ctx.resume(); });

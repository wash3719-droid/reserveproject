/**
 * Tiny deterministic synthesis kit for the Reserve score. Everything is generated from math and a
 * seeded noise source: no samples, no licenses, identical output on every run.
 */
export const SR = 48000;
const TAU = Math.PI * 2;

export class Bus {
  L: Float32Array; R: Float32Array;
  constructor(public seconds: number) { this.L = new Float32Array(Math.ceil(seconds * SR)); this.R = new Float32Array(Math.ceil(seconds * SR)); }
  /** add a mono signal at time t (s) with gain and equal-power pan (−1 left … 1 right) */
  add(t: number, sig: Float32Array, gain = 1, pan = 0) {
    const s0 = Math.round(t * SR);
    const a = (pan + 1) * Math.PI / 4;
    const gl = Math.cos(a) * gain * Math.SQRT2, gr = Math.sin(a) * gain * Math.SQRT2;
    for (let i = 0; i < sig.length; i++) { const k = s0 + i; if (k < 0 || k >= this.L.length) continue; this.L[k] += sig[i] * gl; this.R[k] += sig[i] * gr; }
  }
  /** add with a moving pan (array of pan per sample computed from a function of 0..1) */
  addPanned(t: number, sig: Float32Array, gain: number, pan: (u: number) => number) {
    const s0 = Math.round(t * SR);
    for (let i = 0; i < sig.length; i++) {
      const k = s0 + i; if (k < 0 || k >= this.L.length) continue;
      const a = (pan(i / sig.length) + 1) * Math.PI / 4;
      this.L[k] += sig[i] * Math.cos(a) * gain * Math.SQRT2; this.R[k] += sig[i] * Math.sin(a) * gain * Math.SQRT2;
    }
  }
  mixInto(dst: Bus, gain = 1) { for (let i = 0; i < this.L.length; i++) { dst.L[i] += this.L[i] * gain; dst.R[i] += this.R[i] * gain; } }
  peak() { let p = 0; for (let i = 0; i < this.L.length; i++) p = Math.max(p, Math.abs(this.L[i]), Math.abs(this.R[i])); return p; }
  scale(g: number) { for (let i = 0; i < this.L.length; i++) { this.L[i] *= g; this.R[i] *= g; } }
}

// seeded noise
let seed = 0x9e3779b9;
export function resetNoise(s = 0x9e3779b9) { seed = s >>> 0; }
export function noise() { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return (seed / 4294967296) * 2 - 1; }

export const buf = (sec: number) => new Float32Array(Math.max(1, Math.ceil(sec * SR)));
export const env = (t: number, a: number, d: number) => (t < a ? t / a : Math.exp(-(t - a) * d));
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** RBJ biquad, in place. type: lp | hp | bp. freq may be a function of normalized time for sweeps. */
export function biquad(x: Float32Array, type: "lp" | "hp" | "bp", freq: number | ((u: number) => number), q = 0.707) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  const calc = (f: number) => {
    const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let n0 = 0, n1 = 0, n2 = 0;
    if (type === "lp") { n0 = (1 - c) / 2; n1 = 1 - c; n2 = (1 - c) / 2; }
    else if (type === "hp") { n0 = (1 + c) / 2; n1 = -(1 + c); n2 = (1 + c) / 2; }
    else { n0 = al; n1 = 0; n2 = -al; }
    const d0 = 1 + al;
    b0 = n0 / d0; b1 = n1 / d0; b2 = n2 / d0; a1 = (-2 * c) / d0; a2 = (1 - al) / d0;
  };
  if (typeof freq === "number") calc(freq);
  for (let i = 0; i < x.length; i++) {
    if (typeof freq === "function" && i % 32 === 0) calc(freq(i / x.length));
    const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

/** Schroeder/Freeverb-style room for the send bus. */
export function reverb(inL: Float32Array, inR: Float32Array, size = 0.84, damp = 0.35) {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116];
  const aps = [556, 441, 341, 225];
  const run = (x: Float32Array, spread: number) => {
    const out = new Float32Array(x.length);
    for (const c of combs) {
      const n = c + spread; const line = new Float32Array(n); let idx = 0, filt = 0;
      for (let i = 0; i < x.length; i++) {
        const y = line[idx]; filt = y * (1 - damp) + filt * damp;
        line[idx] = x[i] * 0.015 + filt * size; idx = (idx + 1) % n; out[i] += y;
      }
    }
    for (const a of aps) {
      const n = a + spread; const line = new Float32Array(n); let idx = 0;
      for (let i = 0; i < out.length; i++) { const b = line[idx]; const y = -out[i] + b; line[idx] = out[i] + b * 0.5; idx = (idx + 1) % n; out[i] = y; }
    }
    return out;
  };
  return { L: run(inL, 0), R: run(inR, 23) };
}

/* ───────────── voices ───────────── */

export function kick(opts: { pitch?: number; drop?: number; decay?: number; len?: number; click?: number } = {}) {
  const { pitch = 48, drop = 95, decay = 7, len = 0.55, click = 0.25 } = opts;
  const x = buf(len); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; const f = pitch + drop * Math.exp(-t * 32);
    ph += TAU * f / SR;
    x[i] = Math.sin(ph) * env(t, 0.002, decay) + noise() * click * Math.exp(-t * 420);
  }
  return x;
}

export function sub(freq: number, len: number, decay = 2) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sin(TAU * freq * t) * env(t, 0.008, decay) * Math.min(1, (len - t) * 20); }
  return x;
}

export function hat(open = false) {
  const x = buf(open ? 0.3 : 0.06);
  for (let i = 0; i < x.length; i++) x[i] = noise() * Math.exp(-(i / SR) * (open ? 14 : 75));
  return biquad(biquad(x, "hp", 7200), "hp", 7200);
}

export function snare() {
  const x = buf(0.32);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = noise() * Math.exp(-t * 22) * 0.8; }
  biquad(x, "bp", 1900, 0.8);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] += Math.sin(TAU * 185 * t) * Math.exp(-t * 34) * 0.6; }
  return x;
}

/** short textured click (rim, mechanical latch) */
export function click(freq = 2600, decay = 260, body = 0.35) {
  const x = buf(0.08);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = noise() * Math.exp(-t * decay * 1.6); }
  biquad(x, "bp", freq, 2.2);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = x[i] * 2.2 + Math.sin(TAU * freq * 0.62 * t) * Math.exp(-t * decay) * body; }
  return x;
}

/** mechanical clock tick (hi) or tock (lo) */
export function tick(hi = true) {
  const f = hi ? 3400 : 2500;
  const a = click(f, 420, 0.5), b = click(f * 1.31, 600, 0.2);
  const x = buf(0.08);
  const off = Math.round(0.004 * SR);
  for (let i = 0; i < x.length; i++) { x[i] = a[i] + (i >= off ? b[i - off] * 0.5 : 0); }
  // a little wooden body
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] += Math.sin(TAU * (hi ? 900 : 700) * t) * Math.exp(-t * 90) * 0.18; }
  return x;
}

/** inharmonic metal — refined, not clangy */
export function metal(base = 420, len = 1.8, bright = 1) {
  const ratios = [1, 1.483, 2.091, 2.563, 3.374, 4.118, 5.02];
  const decays = [2.2, 2.8, 3.4, 4.6, 6, 7.5, 9];
  const amps = [1, 0.7, 0.55, 0.4, 0.3 * bright, 0.2 * bright, 0.12 * bright];
  const x = buf(len);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; let s = 0;
    for (let k = 0; k < ratios.length; k++) s += Math.sin(TAU * base * ratios[k] * t + k) * amps[k] * Math.exp(-t * decays[k]);
    x[i] = s * 0.22 * Math.min(1, t / 0.0015) + noise() * Math.exp(-t * 300) * 0.25;
  }
  return x;
}

/** deep transition impact: falling sine body, sub tail, low noise thump */
export function impact(len = 2.4, depth = 1) {
  const x = buf(len); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; const f = 31 + 70 * Math.exp(-t * 9);
    ph += TAU * f / SR;
    x[i] = Math.sin(ph) * env(t, 0.003, 1.7) * depth;
  }
  const n = buf(0.5);
  for (let i = 0; i < n.length; i++) n[i] = noise() * Math.exp(-(i / SR) * 14);
  biquad(n, "lp", 380);
  for (let i = 0; i < n.length; i++) x[i] += n[i] * 0.9;
  return x;
}

/** noise riser: band sweeps up, amplitude curves up, cuts at the end */
export function riser(len: number, from = 300, to = 7000) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] = noise() * Math.pow(u, 2.2); }
  biquad(x, "bp", (u) => from * Math.pow(to / from, u), 1.6);
  const tone = buf(len); let ph = 0;
  for (let i = 0; i < tone.length; i++) { const u = i / tone.length; ph += TAU * (110 * Math.pow(4, u)) / SR; x[i] += Math.sin(ph) * Math.pow(u, 3) * 0.18; }
  return x;
}

/** directional movement sound (air past the camera) */
export function whoosh(len = 0.45, from = 500, to = 3200) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] = noise() * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 2); }
  biquad(x, "bp", (u) => from * Math.pow(to / from, Math.sin(Math.PI * u * 0.5)), 1.1);
  return x;
}

/** clean UI tone */
export function blip(freq = 1600, len = 0.12, decay = 30) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (Math.sin(TAU * freq * t) + 0.25 * Math.sin(TAU * freq * 2 * t)) * env(t, 0.003, decay) * 0.5; }
  return x;
}

/** soft keyboard key: plastic tick + felt thump */
export function key() {
  const x = click(3200, 380, 0.15);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = x[i] * 0.7 + Math.sin(TAU * 140 * t) * Math.exp(-t * 70) * 0.35; }
  return x;
}

/** FM bell for the sonic logo */
export function bell(freq: number, len = 2.6, index = 2.4) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; const I = index * Math.exp(-t * 3);
    const m = Math.sin(TAU * freq * 3.5 * t) * I;
    x[i] = (Math.sin(TAU * freq * t + m) * 0.8 + Math.sin(TAU * freq * 2.001 * t) * 0.15 * Math.exp(-t * 4)) * env(t, 0.002, 1.6) * 0.5;
  }
  return x;
}

/** saw-ish additive voice through a lowpass; used for bass and pad */
export function saw(freq: number, len: number, opts: { harm?: number; attack?: number; release?: number; cutoff?: number; detune?: number; sustain?: number; decay?: number } = {}) {
  const { harm = 10, attack = 0.01, release = 0.08, cutoff = 900, detune = 0, sustain = 0.7, decay = 3 } = opts;
  const x = buf(len + release);
  const voices = detune ? [-detune, 0, detune] : [0];
  for (const dt of voices) {
    const f = freq * Math.pow(2, dt / 1200);
    const phase = dt * 13.7;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR; let s = 0;
      for (let k = 1; k <= harm; k++) { if (f * k > 12000) break; s += Math.sin(TAU * f * k * t + phase * k) / k; }
      const a = t < attack ? t / attack : sustain + (1 - sustain) * Math.exp(-(t - attack) * decay);
      const r = t > len ? Math.max(0, 1 - (t - len) / release) : 1;
      x[i] += s * a * r / voices.length;
    }
  }
  biquad(x, "lp", cutoff, 0.8);
  return biquad(x, "lp", cutoff * 1.4, 0.6);
}

export function pluck(freq: number) {
  const x = buf(0.5);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (Math.sin(TAU * freq * t) + 0.35 * Math.sin(TAU * freq * 2 * t) * Math.exp(-t * 20)) * env(t, 0.002, 9) * 0.4; }
  return x;
}

/** soft-knee limiter with lookahead-free gain smoothing, then a ceiling */
export function master(b: Bus, ceiling = 0.89) {
  let g = 1;
  const thr = ceiling * 0.92;
  for (let i = 0; i < b.L.length; i++) {
    const p = Math.max(Math.abs(b.L[i]), Math.abs(b.R[i]));
    const want = p * g > thr ? thr / p : 1;
    g = want < g ? want : g + (1 - g) * 0.00008;
    b.L[i] = Math.max(-ceiling, Math.min(ceiling, b.L[i] * g));
    b.R[i] = Math.max(-ceiling, Math.min(ceiling, b.R[i] * g));
  }
}

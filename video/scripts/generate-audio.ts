/**
 * Renders the Reserve score and sound design to two separate stereo 48 kHz WAV stems:
 *   public/audio/reserve-music.wav   original minimal electronic score (120 BPM, E minor)
 *   public/audio/reserve-sfx.wav     frame-accurate sound design, independent of the score
 * Both come from src/audio/timeline.ts. Fully procedural: no samples, nothing to license.
 * Gain staging keeps the summed mix at or below −1 dBFS; the script prints the measured peaks.
 */
import fs from "node:fs";
import path from "node:path";
import { DURATION_SECONDS, FRAMES_PER_BEAT, FPS } from "../src/config/timing";
import { MUSIC, SFX, sec, type MusicSection } from "../src/audio/timeline";
import {
  Bus, SR, bell, biquad, blip, buf, click, hat, impact, key, kick, master, metal, mtof, noise, pluck, resetNoise, reverb, riser, saw, snare, sub, tick, whoosh,
} from "../src/audio/synth";

resetNoise(20261203);
const LEN = DURATION_SECONDS;
const music = new Bus(LEN), sfx = new Bus(LEN);
const musicSend = new Bus(LEN), sfxSend = new Bus(LEN);
const beatSec = FRAMES_PER_BEAT / FPS; // 0.5 s

/* ───────────── music ───────────── */
const PROG = [
  { root: 28, chord: [52, 55, 59, 62, 66] }, // Em9
  { root: 36, chord: [48, 52, 55, 59, 62] }, // Cmaj9
  { root: 31, chord: [50, 55, 59, 62, 64] }, // G6/9
  { root: 38, chord: [50, 54, 57, 62, 64] }, // Dadd9
];
const barOf = (beat: number) => PROG[Math.floor(beat / 4) % PROG.length];

function beatsIn(s: MusicSection) {
  const b0 = Math.ceil(s.from / FRAMES_PER_BEAT - 1e-6), b1 = Math.floor((s.to - 1) / FRAMES_PER_BEAT);
  const out: number[] = [];
  for (let b = b0; b <= b1; b++) out.push(b);
  return out;
}

function renderSection(s: MusicSection) {
  const g = s.gain ?? 1;
  const beats = beatsIn(s);
  const t0 = sec(s.from), t1 = sec(s.to);
  switch (s.part) {
    case "atmos": {
      // restrained texture: a slow Em(add9) pad behind a filter that opens a little, plus deep sub swells
      const len = t1 - t0;
      for (const m of [40, 52, 59, 66, 71]) {
        const v = saw(mtof(m), len, { harm: 6, attack: 1.6, release: 0.8, cutoff: 520, detune: 11, sustain: 1, decay: 0 });
        for (let i = 0; i < v.length; i++) { const u = i / v.length; v[i] *= Math.min(1, u * 4) * Math.min(1, (1 - u) * 6); }
        music.add(t0, v, 0.035 * g, (m % 3) * 0.35 - 0.35);
        musicSend.add(t0, v, 0.05 * g);
      }
      for (let t = t0; t < t1 - 0.5; t += beatSec * 8) {
        const v = sub(41.2, Math.min(beatSec * 8, t1 - t), 0.5);
        for (let i = 0; i < v.length; i++) v[i] *= Math.min(1, i / (SR * 0.6));
        music.add(t, v, 0.3 * g);
      }
      const bed = buf(len);
      for (let i = 0; i < bed.length; i++) bed[i] = noise() * Math.min(1, i / (SR * 2)) * Math.min(1, (bed.length - i) / (SR * 0.3));
      biquad(bed, "lp", 240);
      music.add(t0, bed, 0.12 * g);
      break;
    }
    case "pulse": {
      for (const b of beats) {
        const t = b * beatSec, rel = (b - beats[0]) / beats.length;
        music.add(t, kick({ pitch: 44, drop: 36, decay: 12, click: 0.04 }), (0.2 + 0.15 * rel) * g);
        music.add(t + beatSec / 2, hat(), (0.025 + 0.03 * rel) * g, 0.3);
        if (rel > 0.5) music.add(t + beatSec * 0.75, hat(), 0.018 * g, -0.3);
      }
      break;
    }
    case "tension": {
      for (const b of beats) {
        const t = b * beatSec, rel = (b - beats[0]) / beats.length;
        music.add(t, kick({ pitch: 46, drop: 70, decay: 9 }), 0.5 * g);
        for (let k = 0; k < 4; k++) music.add(t + k * beatSec / 4, hat(), (k % 2 ? 0.04 : 0.065) * g * (0.7 + rel * 0.5), k % 2 ? 0.35 : -0.2);
        for (let k = 0; k < 2; k++) music.add(t + k * beatSec / 2, saw(mtof(28), 0.13, { harm: 10, cutoff: 240 + rel * 900, attack: 0.004, decay: 18, sustain: 0.2 }), 0.42 * g);
        if ((b - beats[0]) % 4 === 3) music.add(t + beatSec * 0.75, snare(), 0.1 * g, 0.1);
      }
      break;
    }
    case "arrival": {
      // after the break: deep sub and a wide chord, then the hats come back
      const len = t1 - t0;
      const v = sub(41.2, len, 0.35);
      music.add(t0, v, 0.36 * g);
      for (const m of [40, 52, 59, 64, 66, 71]) {
        const p = saw(mtof(m), len, { harm: 8, attack: 0.08, release: 0.5, cutoff: 1100, detune: 8, sustain: 0.55, decay: 0.8 });
        music.add(t0, p, 0.04 * g, (m % 3) * 0.35 - 0.35);
        musicSend.add(t0, p, 0.06 * g);
      }
      for (const b of beats) {
        const t = b * beatSec;
        if (t < t0 + 2) continue;
        music.add(t + beatSec / 2, hat(), 0.05 * g, 0.3);
        if (t > t1 - 2) { music.add(t, kick({ pitch: 46, drop: 60, decay: 10 }), 0.35 * g); }
      }
      break;
    }
    case "drive":
    case "groove":
    case "grooveFiltered": {
      const filt = s.part === "grooveFiltered";
      const drive = s.part === "drive";
      for (const b of beats) {
        const t = b * beatSec, bar = barOf(b), inBar = b % 4;
        if (!filt || inBar % 2 === 0) music.add(t, kick({ pitch: 47, drop: 90, decay: 8 }), 0.62 * g);
        if (!filt && inBar % 2 === 1) { music.add(t, snare(), 0.3 * g, 0.05); musicSend.add(t, snare(), 0.08 * g); }
        if (drive && inBar === 3 && b === beats[beats.length - 1] - 0) { for (let k = 1; k < 4; k++) music.add(t + k * beatSec / 4, snare(), 0.14 * g * k, 0.05); }
        for (let k = 0; k < 4; k++) {
          const hv = filt ? (k % 2 ? 0.09 : 0.11) : (k === 2 ? 0.1 : k % 2 ? 0.035 : 0.05);
          music.add(t + k * beatSec / 4, hat(!filt && k === 2 && inBar === 3), hv * g, k % 2 ? 0.4 : -0.25);
        }
        // bass: eighths, root and octave
        const pat = [1, 0, 1, 1];
        for (let k = 0; k < 2; k++) {
          const step = (inBar * 2 + k) % 4;
          if (!pat[step]) continue;
          const note = bar.root + (step === 3 ? 12 : 0);
          music.add(t + k * beatSec / 2, saw(mtof(note), filt ? 0.1 : 0.2, { harm: 12, cutoff: filt ? 240 : 520, attack: 0.004, decay: 10, sustain: 0.35 }), 0.5 * g);
        }
        // pad: one chord per bar
        if (inBar === 0 || b === beats[0]) {
          const len = Math.min((4 - inBar) * beatSec, t1 - t);
          for (const m of bar.chord) {
            const v = saw(mtof(m), len, { harm: 9, attack: 0.25, release: 0.3, cutoff: filt ? 520 : 1250, detune: 8, sustain: 0.85, decay: 1 });
            music.add(t, v, 0.034 * g, (m % 3) * 0.3 - 0.3);
            musicSend.add(t, v, 0.03 * g);
          }
        }
      }
      break;
    }
    case "arp": {
      for (const b of beats) {
        const bar = barOf(b);
        for (let k = 0; k < 4; k++) {
          const m = bar.chord[(b * 4 + k) % bar.chord.length] + 12;
          const t = b * beatSec + k * beatSec / 4;
          const v = pluck(mtof(m));
          music.add(t, v, 0.075 * g, k % 2 ? 0.45 : -0.45);
          musicSend.add(t, v, 0.06 * g);
        }
      }
      break;
    }
    case "outro": {
      // resolve: sub and a long Em(add9) bloom, nothing rhythmic
      const len = t1 - t0;
      const v = sub(41.2, len, 0.45);
      for (let i = 0; i < v.length; i++) v[i] *= Math.min(1, i / (SR * 0.3));
      music.add(t0, v, 0.26 * g);
      for (const m of [40, 52, 59, 66, 71, 76]) {
        const p = saw(mtof(m), len - 0.4, { harm: 7, attack: 0.9, release: 0.4, cutoff: 900, detune: 9, sustain: 0.8, decay: 0.3 });
        for (let i = 0; i < p.length; i++) p[i] *= Math.min(1, (p.length - i) / (SR * 1.2));
        music.add(t0, p, 0.03 * g, (m % 3) * 0.35 - 0.35);
        musicSend.add(t0, p, 0.05 * g);
      }
      break;
    }
  }
}
MUSIC.forEach(renderSection);

/* ───────────── sound effects ───────────── */
function shimmer(len: number) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, u = i / x.length;
    const e = Math.pow(Math.sin(Math.PI * u), 1.5);
    x[i] = (Math.sin(2 * Math.PI * 2637 * t) * 0.5 + Math.sin(2 * Math.PI * 3951 * t + 1) * 0.35 + Math.sin(2 * Math.PI * 5274 * t + 2) * 0.2) * e * (0.6 + 0.4 * Math.sin(2 * Math.PI * 9 * t));
  }
  return x;
}
function reversed(x: Float32Array) { return x.slice().reverse(); }
function subDrop() {
  const x = buf(1.8); let ph = 0;
  for (let i = 0; i < x.length; i++) { const t = i / SR; ph += 2 * Math.PI * (36 + 40 * Math.exp(-t * 4)) / SR; x[i] = Math.sin(ph) * Math.min(1, t / 0.01) * Math.exp(-t * 1.6); }
  return x;
}

for (const s of SFX) {
  const t = sec(s.frame), g = s.gain ?? 1, p = s.pan ?? 0;
  const place = (x: Float32Array, gain: number, send = 0) => {
    if (s.panTo != null) sfx.addPanned(t, x, gain, (u) => p + (s.panTo! - p) * u);
    else sfx.add(t, x, gain, p);
    if (send) sfxSend.add(t, x, gain * send);
  };
  switch (s.kind) {
    case "tick": place(tick(true), g); break;
    case "tock": place(tick(false), g); break;
    case "key": place(key(), g, 0.15); break;
    case "mouse": place(click(2900, 520, 0.2), g); sfx.add(t + 0.075, click(2300, 620, 0.15), g * 0.6, p); break;
    case "blip": place(blip(s.param ?? 1600, 0.1, 40), g, 0.2); break;
    case "confirm": place(blip(1318.5, 0.3, 14), g, 0.35); sfx.add(t + 0.07, blip(1760, 0.45, 9), g, p); sfxSend.add(t + 0.07, blip(1760, 0.45, 9), g * 0.35); break;
    case "metal": place(metal(s.param ?? 420, 2.2), g, 0.45); break;
    case "lock": {
      const k = [1, 1.189, 1.498][s.param ?? 0]; // E, G, B: the strata are a chord
      place(click(1300 * k, 320, 0.4), g);
      place(metal(390 * k, 0.6, 0.5), g * 0.45, 0.25);
      place(kick({ pitch: 70, drop: 50, decay: 26, click: 0.1, len: 0.2 }), g * 0.4);
      break;
    }
    case "impact": place(impact(2.4, 1), g * 0.9, 0.25); break;
    case "softImpact": place(impact(1.2, 0.6), g * 0.7, 0.2); break;
    case "riser": place(riser(s.dur ?? 1), g); break;
    case "reverse": {
      const len = s.dur ?? 0.5;
      const r = reversed(metal(520, len, 0.6));
      const n = buf(len); for (let i = 0; i < n.length; i++) n[i] = noise() * Math.pow(i / n.length, 3);
      biquad(n, "bp", 1800, 0.9);
      for (let i = 0; i < r.length; i++) r[i] = r[i] * 0.8 + n[i] * 0.6;
      place(r, g, 0.3);
      break;
    }
    case "whoosh": place(s.param === 1 ? whoosh(s.dur ?? 0.6, 180, 1600) : whoosh(s.dur ?? 0.4), g); break;
    case "click": place(click(s.param ?? 2400, 300, 0.3), g); break;
    case "shimmer": place(shimmer(s.dur ?? 0.8), g * 0.25, 0.6); break;
    case "bell": place(bell(mtof(s.param ?? 69), 2.8), g, 0.5); break;
    case "chord": {
      for (const m of [45, 57, 64, 71, 72]) {
        const v = saw(mtof(m), 1.6, { harm: 8, attack: 0.05, release: 0.9, cutoff: 1600, detune: 7, sustain: 0.6, decay: 1.2 });
        sfx.add(t, v, 0.06 * g, (m % 3) * 0.3 - 0.3);
        sfxSend.add(t, v, 0.06 * g);
      }
      place(bell(mtof(81), 3), g * 0.35, 0.6);
      break;
    }
    case "subDrop": place(subDrop(), g * 0.8); break;
    case "lowWhoosh": place(whoosh(s.dur ?? 0.6, 140, 900), g); break;
    case "pulse": {
      const f0 = s.param ?? 82.4, len = 0.9;
      const x = buf(len);
      for (let i = 0; i < x.length; i++) { const tt = i / SR; x[i] = (Math.sin(2 * Math.PI * f0 * tt) + 0.3 * Math.sin(2 * Math.PI * f0 * 2 * tt)) * Math.min(1, tt / 0.01) * Math.exp(-tt * 4.5); }
      place(x, g * 0.5, 0.3);
      break;
    }
    case "swell": {
      const len = s.dur ?? 0.8;
      const x = buf(len);
      for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] = noise() * Math.pow(u, 2) * Math.min(1, (1 - u) * 30); }
      biquad(x, "bp", (u) => 400 * Math.pow(6, u), 0.9);
      place(x, g, 0.4);
      break;
    }
    case "sig": place(bell(mtof(88), 2.2, 1.6), g * 0.5, 0.55); break; // E6: the accent stratum
    case "signature": {
      // Reserve sonic signature: E5 → B5 → E6 over a warm Em(add9) bloom, resolved on the downbeat
      [[76, 0], [83, 0.12], [88, 0.24]].forEach(([m, dt]) => { sfx.add(t + dt, bell(mtof(m), 3.2, 1.8), g * 0.42, (m - 82) / 12); sfxSend.add(t + dt, bell(mtof(m), 3.2, 1.8), g * 0.3); });
      for (const m of [40, 52, 59, 64, 66, 71]) {
        const v = saw(mtof(m), 2.4, { harm: 8, attack: 0.06, release: 1.4, cutoff: 1500, detune: 7, sustain: 0.55, decay: 1.1 });
        sfx.add(t, v, 0.05 * g, (m % 3) * 0.3 - 0.3);
        sfxSend.add(t, v, 0.06 * g);
      }
      place(impact(1.6, 0.5), g * 0.45, 0.2);
      break;
    }
  }
}

/* ───────────── space, gain staging, master ───────────── */
for (const [send, dst, amt] of [[musicSend, music, 0.9], [sfxSend, sfx, 1.0]] as const) {
  const r = reverb(send.L, send.R, 0.86, 0.3);
  for (let i = 0; i < dst.L.length; i++) { dst.L[i] += r.L[i] * amt; dst.R[i] += r.R[i] * amt; }
}
// DC/rumble cleanup, keep the sub but nothing below ~25 Hz
for (const b of [music, sfx]) { biquad(b.L, "hp", 24); biquad(b.R, "hp", 24); }

// fade the very end so the last frame is silent
const fadeEnd = (b: Bus) => { const n = Math.round(0.35 * SR); for (let i = 0; i < n; i++) { const k = b.L.length - 1 - i; const gg = i / n; b.L[k] *= gg; b.R[k] *= gg; } };
fadeEnd(music); fadeEnd(sfx);

// relative balance, then scale both stems together so the SUM peaks at −1.5 dBFS
music.scale(0.8);
const sum = new Bus(LEN); music.mixInto(sum); sfx.mixInto(sum);
const target = Math.pow(10, -1.5 / 20);
const g = target / sum.peak();
music.scale(g); sfx.scale(g);
master(music, 0.95); master(sfx, 0.95);

function writeWav(file: string, b: Bus) {
  const n = b.L.length, data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0); data.writeUInt32LE(36 + n * 4, 4); data.write("WAVE", 8); data.write("fmt ", 12);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const d = (noise() + noise()) * 0.5 / 32768; // TPDF dither
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.L[i] + d)) * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.R[i] + d)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, data);
}
const outDir = path.join(process.cwd(), "public/audio");
fs.mkdirSync(outDir, { recursive: true });
writeWav(path.join(outDir, "reserve-music.wav"), music);
writeWav(path.join(outDir, "reserve-sfx.wav"), sfx);
const check = new Bus(LEN); music.mixInto(check); sfx.mixInto(check);
const db = (v: number) => (20 * Math.log10(v)).toFixed(2);
console.log(`music peak ${db(music.peak())} dBFS · sfx peak ${db(sfx.peak())} dBFS · summed peak ${db(check.peak())} dBFS · ${MUSIC.length} music sections · ${SFX.length} sound cues`);

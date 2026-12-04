import { CUE, FPS, FRAMES_PER_BEAT, SCENES, at } from "../config/timing";
import { DEMO_CLICKS, DEMO_SWITCHES, DEMO_TYPING } from "../scenes/S05Demo";

/**
 * The film's two audio timelines, as data, in absolute frames (60 fps), built from the same cues
 * the picture uses.
 *
 * MUSIC: sections of an original ~120 BPM minimal electronic score in E minor.
 * SFX:   one entry per sound, each tied to a visual action.
 * scripts/generate-audio.ts renders both to separate WAV stems in public/audio.
 */
export const sec = (frame: number) => frame / FPS;

export type MusicPart = "atmos" | "pulse" | "tension" | "arrival" | "groove" | "grooveFiltered" | "arp" | "drive" | "outro";
export interface MusicSection { from: number; to: number; part: MusicPart; gain?: number }

const end = (id: keyof typeof SCENES) => SCENES[id].from + SCENES[id].duration;
const BREAK_FROM = at("divide", CUE.divide.silence); // 00:15.0 — the break before the reveal

export const MUSIC: MusicSection[] = [
  { from: 0, to: at("problem", 0), part: "atmos" }, // restrained texture + deep sub
  { from: at("problem", 0), to: BREAK_FROM, part: "atmos", gain: 0.7 },
  { from: at("problem", 0), to: at("divide", 0), part: "pulse" }, // percussion enters as tension builds
  { from: at("divide", 0), to: BREAK_FROM, part: "tension" },
  // BREAK: 00:15.0–00:16.0 nothing but the tail of the room
  { from: at("reveal", 0), to: at("demo", 0), part: "arrival" },
  { from: at("demo", 0), to: end("demo"), part: "groove" }, // fuller, confident rhythm for the product
  { from: at("demo", 240), to: end("demo"), part: "arp", gain: 0.85 },
  { from: at("infra", 0), to: at("infra", CUE.infra.terms), part: "grooveFiltered" },
  { from: at("infra", CUE.infra.terms), to: end("infra"), part: "groove", gain: 0.9 },
  { from: at("infra", CUE.infra.terms), to: end("infra"), part: "arp", gain: 0.7 },
  { from: at("position", 0), to: at("position", CUE.position.out), part: "drive" },
  { from: at("lockup", 0), to: end("lockup"), part: "outro" },
];

export type SfxKind =
  | "tick" | "tock" | "key" | "mouse" | "blip" | "confirm" | "metal" | "lock" | "impact" | "softImpact"
  | "riser" | "whoosh" | "lowWhoosh" | "click" | "pulse" | "sig" | "signature" | "subDrop" | "reverse" | "swell" | "shimmer" | "bell" | "chord";
export interface Sfx { frame: number; kind: SfxKind; gain?: number; pan?: number; param?: number; dur?: number; panTo?: number }

const sfx: Sfx[] = [];
const push = (s: Sfx) => sfx.push(s);

/* 01 hook */
{
  const H = CUE.hook;
  push({ frame: H.line, kind: "swell", dur: 0.9, gain: 0.35 }); // the line draws on
  push({ frame: H.line, kind: "pulse", param: 82.4, gain: 0.5 }); // E2 sub pulse under the first frame
  [H.w1, H.w2, H.w3].forEach((w, i) => push({ frame: w, kind: "key", gain: 0.45, pan: -0.25 + i * 0.25 }));
  push({ frame: H.swap - 4, kind: "whoosh", dur: 0.35, gain: 0.18, pan: 0.2, panTo: -0.2 });
  [0, 8, 16].forEach((d, i) => push({ frame: H.swap + 10 + d, kind: "key", gain: 0.32, pan: -0.2 + i * 0.2 }));
  push({ frame: H.simple - 6, kind: "lowWhoosh", dur: 0.6, gain: 0.35 }); // the line folds
  for (let i = 0; i < 10; i++) push({ frame: H.simple + 20 + i * 2, kind: "tick", gain: 0.16 + (i % 3) * 0.03, pan: -0.6 + i * 0.13 }); // route corners lock
  push({ frame: H.fold, kind: "reverse", dur: 32 / FPS, gain: 0.4 });
}

/* 02 problem */
{
  const P = CUE.problem, o = at("problem", 0);
  push({ frame: o, kind: "softImpact", gain: 0.7 });
  for (let i = 0; i < 12; i++) push({ frame: o + 6 + i * 3, kind: "click", param: 2200 + (i % 4) * 300, gain: 0.1, pan: -0.1 + (i % 5) * 0.1 }); // matrix assembles
  push({ frame: o + P.pan - 6, kind: "whoosh", dur: 0.55, gain: 0.42, pan: 0.7, panTo: -0.7 }); // camera pan
  push({ frame: o + P.depth, kind: "swell", dur: 1.0, gain: 0.25 }); // depth tries to build
  push({ frame: o + P.retreat, kind: "subDrop", gain: 0.55 }); // and falls back
  push({ frame: o + P.out, kind: "reverse", dur: 18 / FPS, gain: 0.25 });
}

/* 03 divide */
{
  const D = CUE.divide, o = at("divide", 0);
  for (let i = 0; i < 7; i++) push({ frame: o + D.left + i * 4, kind: "blip", param: 1318.5, gain: 0.09, pan: -0.6 });
  for (let i = 0; i < 5; i++) push({ frame: o + D.right + i * 5, kind: "blip", param: 1975.5, gain: 0.09, pan: 0.6 });
  push({ frame: o + D.reach, kind: "swell", dur: 0.7, gain: 0.2 });
  push({ frame: o + D.fall, kind: "lowWhoosh", dur: 0.5, gain: 0.22 });
  push({ frame: o + D.fall + 40, kind: "swell", dur: 0.6, gain: 0.14 });
  // silence 00:15.0 → the collapse pulls both sides into one point, under a reverse swell
  push({ frame: o + D.collapse, kind: "whoosh", dur: 0.55, gain: 0.22, pan: -0.8, panTo: 0 });
  push({ frame: o + D.collapse, kind: "whoosh", dur: 0.55, gain: 0.22, pan: 0.8, panTo: 0 });
  push({ frame: at("reveal", 0) - 30, kind: "reverse", dur: 30 / FPS, gain: 0.55 });
}

/* 04 reveal: the sonic signature appears for the first time */
{
  const R = CUE.reveal, o = at("reveal", 0);
  push({ frame: o, kind: "impact", gain: 1 });
  R.bars.forEach((b, i) => push({ frame: o + b, kind: "lock", param: i, gain: 0.55 }));
  push({ frame: o + R.bars[2] + 8, kind: "sig", gain: 0.55 }); // the accent stratum lights
  push({ frame: o + R.word - 4, kind: "whoosh", dur: 0.4, gain: 0.16, pan: -0.2, panTo: 0.4 });
  push({ frame: o + R.lift, kind: "lowWhoosh", dur: 0.5, gain: 0.2 });
  push({ frame: o + R.open - 4, kind: "riser", dur: 40 / FPS, gain: 0.32 });
}

/* 05 product preview */
{
  const o = at("demo", 0), C = CUE.demo;
  push({ frame: o, kind: "softImpact", gain: 0.6 });
  for (let i = 0; i < 6; i++) push({ frame: o + 6 + i * 4, kind: "tick", gain: 0.08, pan: 0.3 }); // rows land
  DEMO_CLICKS.forEach((c) => push({ frame: o + c, kind: "mouse", gain: 0.42, pan: 0.15 }));
  DEMO_TYPING.forEach(([s, n, r]) => { for (let k = 0; k < n; k++) push({ frame: o + s + k * r, kind: "key", gain: 0.26, pan: -0.1 + (k % 3) * 0.08 }); });
  DEMO_SWITCHES.forEach((s) => push({ frame: o + s - 4, kind: "whoosh", dur: 0.3, gain: 0.2, pan: 0.5, panTo: -0.5 }));
  push({ frame: o + C.submit + 8, kind: "confirm", gain: 0.42 });
  push({ frame: o + C.commitClick + 6, kind: "confirm", gain: 0.42 });
  for (let d = 1; d <= 8; d++) push({ frame: o + C.progress + Math.round((96 * d) / 8) - 6, kind: d % 2 ? "tick" : "tock", gain: 0.3 }); // demo clock advances
  push({ frame: o + 668, kind: "riser", dur: 52 / FPS, gain: 0.35 });
}

/* 06 infrastructure */
{
  const I = CUE.infra, o = at("infra", 0);
  push({ frame: o, kind: "softImpact", gain: 0.65 });
  [6, 12, 18].forEach((d, i) => push({ frame: o + d, kind: "lock", param: i === 1 ? 2 : 0, gain: 0.35, pan: i === 0 ? -0.5 : i === 2 ? 0.5 : 0 }));
  push({ frame: o + I.flowA, kind: "pulse", param: 164.8, gain: 0.35 }); // E3
  push({ frame: o + I.flowB, kind: "pulse", param: 123.5, gain: 0.35 }); // B2
  push({ frame: o + I.flowC, kind: "pulse", param: 246.9, gain: 0.35 }); // B3
  push({ frame: o + I.terms, kind: "lock", param: 1, gain: 0.4 });
  for (let i = 0; i < 4; i++) push({ frame: o + I.commits + 8 + i * 9, kind: "tick", gain: 0.2, pan: 0.5 });
  for (let i = 0; i < 26; i += 2) push({ frame: o + I.chain + Math.round(i * 1.6), kind: "click", param: 2600, gain: 0.12, pan: -0.6 + i * 0.05 });
  push({ frame: o + I.chain + 40, kind: "swell", dur: 1.1, gain: 0.18 });
  push({ frame: o + I.out, kind: "whoosh", dur: 0.5, gain: 0.25, pan: -0.7, panTo: 0 });
  push({ frame: o + I.out, kind: "whoosh", dur: 0.5, gain: 0.25, pan: 0.7, panTo: 0 });
}

/* 07 positioning */
{
  const Q = CUE.position, o = at("position", 0);
  push({ frame: o, kind: "impact", gain: 0.7 });
  push({ frame: o + Q.one, kind: "metal", param: 329.6, gain: 0.35 });
  push({ frame: o + Q.split, kind: "lowWhoosh", dur: 0.55, gain: 0.3 });
  push({ frame: o + Q.dev, kind: "lock", param: 0, gain: 0.3, pan: -0.4 });
  push({ frame: o + Q.cap, kind: "lock", param: 2, gain: 0.3, pan: 0.4 });
  push({ frame: o + Q.newWay - 14, kind: "whoosh", dur: 0.35, gain: 0.2 });
  [0, 8, 16].forEach((d) => push({ frame: o + Q.newWay + d, kind: "key", gain: 0.3 }));
  push({ frame: at("lockup", 0) - 22, kind: "reverse", dur: 22 / FPS, gain: 0.45 });
}

/* 08 lockup: the full sonic signature */
{
  const K = CUE.lockup, o = at("lockup", 0);
  push({ frame: o, kind: "subDrop", gain: 0.6 });
  K.bars.forEach((b, i) => push({ frame: o + b, kind: "lock", param: i, gain: 0.5 }));
  push({ frame: o + K.word - 4, kind: "whoosh", dur: 0.45, gain: 0.14, pan: -0.2, panTo: 0.4 });
  push({ frame: o + K.sig, kind: "signature", gain: 0.8 });
  push({ frame: o + K.tag, kind: "swell", dur: 0.6, gain: 0.12 });
  [0, 8].forEach((d) => push({ frame: o + K.meta + d, kind: "tick", gain: 0.14 }));
}

export const SFX: Sfx[] = sfx.sort((a, b) => a.frame - b.frame);
export const BEATS_PER_SECOND = FPS / FRAMES_PER_BEAT;
export { BREAK_FROM };

import { Easing, interpolate } from "remotion";

/**
 * Custom easing set. Different curves for different jobs, so the film never moves with one
 * generic spring: quick confident entrances, heavy settles, mechanical snaps and slow camera drifts.
 */
export const EASE = {
  /** fast out, long settle — typography entrances */
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  /** heavier settle for big shapes */
  quintOut: Easing.bezier(0.22, 1, 0.36, 1),
  /** symmetric, for camera moves and wipes */
  inOut: Easing.bezier(0.76, 0, 0.24, 1),
  /** soft in-out for drifting */
  sine: Easing.bezier(0.37, 0, 0.63, 1),
  /** accelerate away — exits */
  expoIn: Easing.bezier(0.7, 0, 0.84, 0),
  /** mechanical snap: almost linear, then a hard stop */
  snap: Easing.bezier(0.5, 0, 0.1, 1),
  /** a tiny overshoot for locking parts (≈3%), never a bounce */
  lock: Easing.bezier(0.34, 1.32, 0.64, 1),
  linear: (t: number) => t,
} as const;

export type EaseFn = (t: number) => number;

/** 0→1 progress over [start, start+dur], clamped and eased. */
export function prog(frame: number, start: number, dur: number, ease: EaseFn = EASE.expoOut): number {
  if (dur <= 0) return frame >= start ? 1 : 0;
  return ease(Math.min(1, Math.max(0, (frame - start) / dur)));
}

/** linear map with clamping */
export function map(v: number, inA: number, inB: number, outA: number, outB: number, ease: EaseFn = EASE.linear): number {
  return interpolate(v, [inA, inB], [outA, outB], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Velocity of an eased progress, in units per frame — drives directional motion blur. */
export function velocity(fn: (f: number) => number, frame: number): number {
  return fn(frame + 0.5) - fn(frame - 0.5);
}

/** Deterministic hash noise in [0,1) for a seed — no Math.random in the film. */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

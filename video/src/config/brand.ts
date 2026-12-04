/**
 * Reserve brand, mirrored from the website's design tokens (globals.css @theme) and Logo.tsx.
 * Change a value here and every scene follows.
 */
export const INK = {
  bg: "#080908",
  bg2: "#101210",
  surface: "#151815",
  surface2: "#1b1f1b",
  t1: "#F5F5F3",
  t2: "#C9CCC8",
  muted: "#939993",
  faint: "#5F655F",
  line: "#252925",
  line2: "#1B1E1B",
  accent: "#7EE5B0",
  accentDim: "#3F7A5C",
  warn: "#E8C77A",
} as const;

export const FONT = '"Geist Variable", "Helvetica Neue", Helvetica, Arial, sans-serif';
export const MONO = '"Geist Mono Variable", ui-monospace, "SFMono-Regular", monospace';

/** Display type as on the site: weight 500, tracking −0.045em, tight leading. */
export const DISPLAY = { fontFamily: FONT, fontWeight: 500, letterSpacing: "-0.045em", lineHeight: 0.98 } as const;
/** Numbers and on-chain data. */
export const NUM = { fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" } as const;
/** Eyebrow labels: mono, uppercase, 0.08em. */
export const EYEBROW = { fontFamily: MONO, textTransform: "uppercase", letterSpacing: "0.08em", color: INK.muted } as const;

/** Radii from the site: buttons 7, panels 10–12, pills 5 (at 1× web scale). */
export const RADIUS = { button: 7, panel: 12, pill: 5 } as const;

/** Logo geometry (viewBox 0 0 32 32), from Logo.tsx. */
export const LOGO = {
  viewBox: 32,
  frame: { x: 2.25, y: 2.25, size: 27.5, rx: 7, stroke: 2.5 },
  bars: [
    { x: 8, y: 11, w: 9, h: 3 },
    { x: 8, y: 16, w: 12.5, h: 3 },
    { x: 8, y: 21, w: 16, h: 3 },
  ],
  /** perimeter of the rounded frame, for the stroke draw-on */
  perimeter: 4 * (27.5 - 14) + 2 * Math.PI * 7,
} as const;

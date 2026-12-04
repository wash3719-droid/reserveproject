import React from "react";
import { DISPLAY, EYEBROW, INK, LOGO, MONO } from "../config/brand";
import { EASE, hash, prog, type EaseFn } from "../lib/anim";

/** Full-frame absolutely positioned layer. */
export const Layer: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

/** Motion blur proportional to speed (px/frame). Plain CSS blur: SVG filters flickered in headless Chrome. */
export const Blur: React.FC<{ speed: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ speed, style, children }) => {
  const r = Math.min(24, Math.abs(speed) * 0.5);
  const base = style?.filter;
  return <div style={{ ...style, filter: r > 0.15 ? `${base ? base + " " : ""}blur(${r.toFixed(2)}px)` : base }}>{children}</div>;
};

/**
 * Typography mask reveal: the line rises from behind an invisible edge, with blur following speed.
 */
export const MaskLine: React.FC<{
  f: number; at: number; dur?: number; dir?: "up" | "down" | "left" | "right"; ease?: EaseFn;
  out?: number; outDur?: number; outDir?: "up" | "down"; style?: React.CSSProperties; children: React.ReactNode;
}> = ({ f, at, dur = 30, dir = "up", ease = EASE.expoOut, out, outDur = 18, outDir = "up", style, children }) => {
  const pIn = prog(f, at, dur, ease);
  const pOut = out != null ? prog(f, out, outDur, EASE.expoIn) : 0;
  const sp = (g: (x: number) => number) => Math.abs(g(f + 0.5) - g(f - 0.5));
  const speed = sp((x) => prog(x, at, dur, ease)) + (out != null ? sp((x) => prog(x, out, outDur, EASE.expoIn)) : 0);
  const vertical = dir === "up" || dir === "down";
  const sIn = dir === "up" || dir === "left" ? 1 : -1;
  const sOut = outDir === "up" ? -1 : 1;
  const off = (1 - pIn) * 110 * sIn + pOut * 110 * sOut;
  const tr = vertical ? `translateY(${off}%)` : `translateX(${off}%)`;
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", paddingTop: "0.04em", ...style }}>
      <Blur speed={speed * 60} style={{ transform: tr }}>{children}</Blur>
    </div>
  );
};

/** Big editorial type in the site's display style. */
export const Display: React.FC<{ size: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, color = INK.t1, style, children }) => (
  <div style={{ ...DISPLAY, fontSize: size, color, whiteSpace: "nowrap", ...style }}>{children}</div>
);

/** Mono uppercase eyebrow label, as on the site. */
export const Eyebrow: React.FC<{ size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 18, color, style, children }) => (
  <div style={{ ...EYEBROW, fontSize: size, color: color ?? INK.muted, whiteSpace: "nowrap", ...style }}>{children}</div>
);

/** Per-character mono "type-on" for labels; deterministic, one char per `rate` frames. */
export const TypeOn: React.FC<{ f: number; at: number; text: string; rate?: number; caret?: boolean; style?: React.CSSProperties }> = ({ f, at, text, rate = 1.2, caret = false, style }) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) / rate)));
  const showCaret = caret && f >= at && Math.floor(f / 16) % 2 === 0;
  return <span style={style}>{text.slice(0, n)}<span style={{ opacity: showCaret ? 1 : 0, color: INK.accent }}>▍</span></span>;
};

/** Film grain, regenerated every 2 frames. Subtle; overlay blend. */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.05 }) => {
  const k = Math.floor(frame / 2);
  const x = Math.floor(hash(k) * 200), y = Math.floor(hash(k + 99) * 200);
  return (
    <Layer style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay",
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      backgroundPosition: `${x}px ${y}px` }} />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.45 }) => (
  <Layer style={{ pointerEvents: "none", background: `radial-gradient(120% 90% at 50% 46%, transparent 55%, rgba(0,0,0,${strength}) 100%)` }} />
);

/**
 * Architectural grid: hairlines drawn on from a corner (or centre). `p` 0→1 draws, `o` fades.
 */
export const Grid: React.FC<{ w: number; h: number; step: number; p: number; o?: number; from?: "center" | "left"; color?: string }> = ({ w, h, step, p, o = 1, from = "center", color = INK.line }) => {
  const cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1;
  const ox = (w % step) / 2, oy = (h % step) / 2;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) {
    const x = ox + i * step;
    const d = from === "center" ? Math.abs(x - w / 2) / (w / 2) : x / w;
    const q = Math.min(1, Math.max(0, (p * 1.6 - d * 0.6)));
    if (q <= 0) continue;
    const len = h * EASE.expoOut(q);
    lines.push(<line key={"c" + i} x1={x} x2={x} y1={h / 2 - len / 2} y2={h / 2 + len / 2} />);
  }
  for (let j = 0; j < rows; j++) {
    const y = oy + j * step;
    const d = from === "center" ? Math.abs(y - h / 2) / (h / 2) : y / h;
    const q = Math.min(1, Math.max(0, (p * 1.6 - d * 0.6)));
    if (q <= 0) continue;
    const len = w * EASE.expoOut(q);
    lines.push(<line key={"r" + j} y1={y} y2={y} x1={w / 2 - len / 2} x2={w / 2 + len / 2} />);
  }
  return <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: o * 0.55 }} stroke={color} strokeWidth={1} shapeRendering="crispEdges">{lines}</svg>;
};

/** The required preview label: a small bordered tag, mono. */
export const PreviewTag: React.FC<{ x: number; y: number; opacity?: number; text: string; size?: number; anchor?: "left" | "right" }> = ({ x, y, opacity = 1, text, size = 16, anchor = "left" }) => (
  <div style={{ position: "absolute", [anchor]: x, top: y, opacity, display: "flex", alignItems: "center", gap: size * 0.6, fontFamily: MONO, fontSize: size, textTransform: "uppercase", letterSpacing: "0.08em", color: INK.muted, border: `1px solid ${INK.line}`, borderRadius: 5, padding: `${size * 0.4}px ${size * 0.7}px`, background: "rgba(8,9,8,0.72)", whiteSpace: "nowrap" }}>
    <span style={{ width: size * 0.45, height: size * 0.45, borderRadius: 99, background: INK.warn }} />
    {text}
  </div>
);

/**
 * The Reserve mark, built from its real geometry. `frame` draws the outline on (0→1),
 * `bars` are the three strata (0→1 each, grow from the left), `accent` tints the top stratum.
 */
export const Mark: React.FC<{ size: number; frame?: number; bars?: [number, number, number]; color?: string; accent?: number; style?: React.CSSProperties }> = ({ size, frame = 1, bars = [1, 1, 1], color = INK.t1, accent = 0, style }) => {
  const F = LOGO.frame;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ overflow: "visible", ...style }}>
      <rect x={F.x} y={F.y} width={F.size} height={F.size} rx={F.rx} fill="none" stroke={color} strokeWidth={F.stroke}
        strokeDasharray={`${LOGO.perimeter * frame} ${LOGO.perimeter}`} strokeDashoffset={-LOGO.perimeter * 0.125} strokeLinecap="round" opacity={frame > 0 ? 1 : 0} />
      {LOGO.bars.map((b, i) => {
        const p = bars[i];
        if (p <= 0) return null;
        const fill = i === 0 && accent > 0 ? mixHex(color, INK.accent, accent) : color;
        return <rect key={i} x={b.x} y={b.y} width={b.w * p} height={b.h} rx={1} fill={fill} />;
      })}
    </svg>
  );
};

/** Lowercase wordmark, as on the site: Geist 500, tracking −0.03em. */
export const Wordmark: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = INK.t1, style }) => (
  <div style={{ fontFamily: '"Geist Variable", sans-serif', fontWeight: 500, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1, color, whiteSpace: "nowrap", ...style }}>reserve</div>
);

export function mixHex(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** A precise pointer, drawn as vector (no OS cursor asset). `press` 0→1 squashes it on click. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; scale?: number; opacity?: number }> = ({ x, y, press = 0, scale = 1, opacity = 1 }) => (
  <svg width={28 * scale} height={34 * scale} viewBox="0 0 28 34" style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${1 - press * 0.12})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))", zIndex: 50 }}>
    <path d="M2 2 L2 27 L8.6 20.6 L13.4 31 L17.6 29.1 L12.9 18.9 L22 18.9 Z" fill={INK.t1} stroke={INK.bg} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/** Click ring: a fine circle expanding from the click point. */
export const ClickRing: React.FC<{ f: number; at: number; x: number; y: number; scale?: number }> = ({ f, at, x, y, scale = 1 }) => {
  const p = prog(f, at, 24, EASE.expoOut);
  if (f < at || p >= 1) return null;
  const r = (8 + p * 30) * scale;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, border: `1.5px solid ${INK.accent}`, opacity: 1 - p, zIndex: 49 }} />;
};

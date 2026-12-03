import React from "react";
import { INK } from "../config/brand";
import { CUE } from "../config/timing";
import { EASE, hash, map, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { Blur, Display, Eyebrow, Layer, MaskLine } from "../components/primitives";

const C = CUE.problem;

/** Idle capital: a still matrix of reserves. Nothing moves, which is the point. */
const IdleMatrix: React.FC<{ f: number; cols: number; rows: number; cell: number }> = ({ f, cols, rows, cell }) => {
  const gap = cell * 0.55;
  const W = cols * cell + (cols - 1) * gap, H = rows * cell + (rows - 1) * gap;
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    const dc = Math.abs(c - (cols - 1) / 2) + Math.abs(r - (rows - 1) / 2);
    const p = prog(f, C.idle - 14 + dc * 3 + hash(i) * 4, 22, EASE.lock);
    const s = cell * p;
    // a single slow "breath" passes across the matrix; it never reaches anything
    const breath = Math.max(0, Math.sin((f - 40) / 26 - c * 0.35)) * prog(f, 60, 40);
    const x = c * (cell + gap) + (cell - s) / 2, y = r * (cell + gap) + (cell - s) / 2;
    items.push(<rect key={i} x={x} y={y} width={s} height={s} rx={1.5} fill={INK.surface} stroke={breath > 0.85 && hash(i + 7) > 0.6 ? INK.faint : INK.line} strokeWidth={1.25} />);
  }
  return <svg width={W} height={H} style={{ overflow: "visible" }}>{items}</svg>;
};

/** Order-book depth: bids and asks. Tries to deepen, falls back. Illustrative only. */
const Depth: React.FC<{ f: number; w: number; h: number }> = ({ f, w, h }) => {
  const grow = prog(f, C.depth, 60, EASE.quintOut) * (1 - prog(f, C.retreat, 40, EASE.inOut) * 0.85);
  const appear = prog(f, C.pan - 4, 40, EASE.quintOut);
  const depth = (0.22 + 0.7 * grow) * appear;
  const N = 28;
  const side = (dir: -1 | 1) => {
    const pts: string[] = [`M${w / 2} ${h}`];
    let acc = 0;
    for (let i = 0; i <= N; i++) {
      acc += 0.35 + hash(i * (dir > 0 ? 3 : 5)) * 0.9;
      const x = w / 2 + dir * (i / N) * (w / 2 - 6);
      const y = h - Math.min(h * 0.95, acc * (h / 26) * depth);
      pts.push(`L${x.toFixed(1)} ${y.toFixed(1)}`);
      if (i < N) pts.push(`L${(w / 2 + dir * ((i + 1) / N) * (w / 2 - 6)).toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L${w / 2 + dir * (w / 2 - 6)} ${h} Z`);
    return pts.join(" ");
  };
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <line x1={0} x2={w} y1={h} y2={h} stroke={INK.line} />
      <path d={side(-1)} fill="rgba(245,245,243,0.04)" stroke={INK.muted} strokeWidth={1.5} />
      <path d={side(1)} fill="rgba(245,245,243,0.04)" stroke={INK.muted} strokeWidth={1.5} />
      <line x1={w / 2} x2={w / 2} y1={h * 0.1} y2={h} stroke={INK.faint} strokeDasharray="3 6" />
      {/* the depth the market wants, never reached */}
      <line x1={0} x2={w} y1={h * 0.18} y2={h * 0.18} stroke={INK.accentDim} strokeDasharray="2 8" opacity={prog(f, C.depth + 10, 30)} />
    </svg>
  );
};

export const Problem: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  // camera pan between the two halves: one decisive move with directional blur
  const panP = (x: number) => prog(x, C.pan, 34, EASE.inOut);
  const pan = panP(f) * L.w;
  const panSpeed = (panP(f + 0.5) - panP(f - 0.5)) * L.w;
  const exit = prog(f, C.out, 18, EASE.expoIn);
  const size = L.v ? 96 : 104;

  const halfA = (
    <div style={{ position: "absolute", left: 0, top: 0, width: L.w, height: L.h }}>
      <div style={{ position: "absolute", left: L.safe.left, top: L.v ? L.safe.top + 40 : L.h / 2 - 120 }}>
        <Eyebrow size={L.v ? 22 : 17} style={{ marginBottom: 28, opacity: prog(f, 10, 24) }}>01 / Capital</Eyebrow>
        <MaskLine f={f} at={20} dur={34}><Display size={size}>Capital</Display></MaskLine>
        <MaskLine f={f} at={28} dur={34}><Display size={size} color={INK.muted}>sits idle.</Display></MaskLine>
      </div>
      <div style={{ position: "absolute", left: L.v ? L.w / 2 - 330 : L.w * 0.56, top: L.v ? 960 : L.h / 2 - 170 }}>
        <IdleMatrix f={f} cols={L.v ? 9 : 10} rows={6} cell={L.v ? 46 : 40} />
        <Eyebrow size={L.v ? 20 : 15} style={{ marginTop: 34, opacity: prog(f, 50, 24) }}>Undeployed capital · illustrative</Eyebrow>
      </div>
    </div>
  );

  const dW = L.v ? 840 : 760, dH = L.v ? 440 : 360;
  const halfB = (
    <div style={{ position: "absolute", left: L.w, top: 0, width: L.w, height: L.h }}>
      <div style={{ position: "absolute", left: L.safe.left, top: L.v ? L.safe.top + 40 : L.h / 2 - 170 }}>
        <Eyebrow size={L.v ? 22 : 17} style={{ marginBottom: 28, opacity: prog(f, C.pan + 20, 24) }}>02 / Projects</Eyebrow>
        {(L.v ? ["Projects struggle", "to build deeper", "markets."] : ["Projects struggle", "to build deeper", "markets."]).map((t, i) => (
          <MaskLine key={i} f={f} at={C.pan + 24 + i * 6} dur={34}><Display size={size * 0.9} color={i === 2 ? INK.muted : INK.t1}>{t}</Display></MaskLine>
        ))}
      </div>
      <div style={{ position: "absolute", left: L.v ? (L.w - dW) / 2 : L.w * 0.53, top: L.v ? 1000 : L.h / 2 - dH / 2 + 20 }}>
        <Depth f={f} w={dW} h={dH} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, opacity: prog(f, C.pan + 40, 24) }}>
          <Eyebrow size={L.v ? 20 : 15}>Bids</Eyebrow>
          <Eyebrow size={L.v ? 20 : 15}>Market depth · illustrative</Eyebrow>
          <Eyebrow size={L.v ? 20 : 15}>Asks</Eyebrow>
        </div>
      </div>
    </div>
  );

  return (
    <Layer style={{ opacity: 1 - exit, transform: `scale(${map(exit, 0, 1, 1, 0.97)})` }}>
      <Blur speed={panSpeed * 0.35} style={{ position: "absolute", inset: 0, transform: `translateX(${-pan}px)` }}>
        {halfA}
        {halfB}
      </Blur>
      {/* grid-based wipe: the column lines sweep with the pan */}
      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, opacity: Math.min(1, Math.abs(panSpeed) / 30) * 0.8 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const x = ((i * L.w) / 12 - pan * 1.4) % L.w;
          return <line key={i} x1={(x + L.w) % L.w} x2={(x + L.w) % L.w} y1={0} y2={L.h} stroke={INK.line} />;
        })}
      </svg>
    </Layer>
  );
};

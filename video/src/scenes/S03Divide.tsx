import React from "react";
import { INK, MONO } from "../config/brand";
import { CUE } from "../config/timing";
import { EASE, hash, mix, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { Blur, Display, Eyebrow, Layer, MaskLine } from "../components/primitives";

const C = CUE.divide;

/** Node positions in a unit cluster (−1..1), hand-placed for an editorial, not random, arrangement. */
const CAPITAL = [[-0.2, -0.85], [0.35, -0.5], [-0.45, -0.15], [0.15, 0.05], [-0.1, 0.5], [0.45, 0.55], [-0.5, 0.85]] as const;
const PROJECTS = [[0.25, -0.8], [-0.3, -0.38], [0.3, 0.05], [-0.2, 0.48], [0.3, 0.86]] as const;
const LETTERS = ["K", "M", "A", "B", "C"];

export const Divide: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const cx = L.w / 2, cy = L.v ? L.h / 2 - 60 : L.h / 2 - 50;
  const gap = L.v ? 230 : 250; // half-width of the empty middle
  const spread = L.v ? 210 : 230;
  const node = L.v ? 30 : 26;

  // collapse into one point for the reveal
  const col = prog(f, C.collapse, 40, EASE.inOut);
  const colSpeed = prog(f + 0.5, C.collapse, 40, EASE.inOut) - prog(f - 0.5, C.collapse, 40, EASE.inOut);

  /** cluster centre and axis: landscape left/right, vertical top/bottom */
  const place = (side: -1 | 1, u: readonly [number, number]) => {
    const along = gap + spread * 0.55 + u[0] * spread * 0.5;
    const across = u[1] * spread;
    const x = L.v ? cx + across * 1.25 : cx + side * along;
    const y = L.v ? cy + side * along : cy + across;
    return [mix(x, cx, col), mix(y, cy, col)] as const;
  };

  const reach = (i: number) => {
    // connections reach toward the middle and stop short; they try twice
    const a = prog(f, C.reach + i * 4, 40, EASE.quintOut) * (1 - prog(f, C.fall + i * 3, 30, EASE.inOut) * 0.6);
    const b = prog(f, C.fall + 40 + i * 4, 36, EASE.quintOut) * 0.4;
    return Math.min(1, a + b) * (1 - prog(f, C.silence - 10, 20, EASE.expoIn));
  };

  const lines: React.ReactNode[] = [];
  const shapes: React.ReactNode[] = [];
  CAPITAL.forEach((u, i) => {
    const [x, y] = place(-1, u);
    const p = prog(f, C.left + i * 4, 26, EASE.lock);
    const r = reach(i);
    const tx = L.v ? x : cx - 26, ty = L.v ? cy - 26 : y; // the edge of the gap, never crossed
    lines.push(<line key={"cl" + i} x1={x} y1={y} x2={mix(x, tx, r)} y2={mix(y, ty, r)} stroke={INK.faint} strokeWidth={1.25} strokeDasharray="2 6" />);
    if (r > 0.02) lines.push(<rect key={"ct" + i} x={mix(x, tx, r) - 2.5} y={mix(y, ty, r) - 2.5} width={5} height={5} fill={INK.muted} />);
    shapes.push(<circle key={"c" + i} cx={x} cy={y} r={(node / 2) * p} fill={INK.bg} stroke={INK.t2} strokeWidth={1.5} />);
    shapes.push(<circle key={"cd" + i} cx={x} cy={y} r={4 * p} fill={INK.t2} />);
  });
  PROJECTS.forEach((u, i) => {
    const [x, y] = place(1, u);
    const p = prog(f, C.right + i * 5, 26, EASE.lock);
    const r = reach(i + 2);
    const tx = L.v ? x : cx + 26, ty = L.v ? cy + 26 : y;
    lines.push(<line key={"pl" + i} x1={x} y1={y} x2={mix(x, tx, r)} y2={mix(y, ty, r)} stroke={INK.faint} strokeWidth={1.25} strokeDasharray="2 6" />);
    if (r > 0.02) lines.push(<rect key={"pt" + i} x={mix(x, tx, r) - 2.5} y={mix(y, ty, r) - 2.5} width={5} height={5} fill={INK.muted} />);
    const s = node * 1.25 * p;
    shapes.push(<rect key={"p" + i} x={x - s / 2} y={y - s / 2} width={s} height={s} rx={6} fill={INK.bg} stroke={INK.t2} strokeWidth={1.5} />);
    if (p > 0.6) shapes.push(<text key={"pt2" + i} x={x} y={y + 5.5} textAnchor="middle" fontFamily={MONO} fontSize={15} fill={INK.t2} opacity={(p - 0.6) / 0.4 * (1 - col)}>{LETTERS[i]}</text>);
  });

  // the divide itself: a single hairline down the middle
  const divP = prog(f, 10, 60, EASE.quintOut) * (1 - col);
  const divLen = (L.v ? L.w : L.h) * 0.36 * divP;
  // the point everything collapses into
  const pt = prog(f, C.collapse + 30, 12);

  const lab = (side: -1 | 1) => {
    const o = prog(f, side < 0 ? 30 : 50, 24) * (1 - prog(f, C.collapse - 4, 16));
    const style: React.CSSProperties = L.v
      ? { position: "absolute", left: L.safe.left, top: side < 0 ? cy - gap - spread * 1.25 - 40 : cy + gap + spread * 1.25 + 10, opacity: o }
      : { position: "absolute", left: side < 0 ? cx - gap - spread * 1.1 - 40 : cx + gap + spread * 0.25, top: cy - spread - 70, opacity: o };
    return <div style={style}><Eyebrow size={L.v ? 20 : 16}>{side < 0 ? "Capital providers" : "Projects"}</Eyebrow></div>;
  };

  return (
    <Layer>
      <Blur speed={colSpeed * 200} style={{ position: "absolute", inset: 0 }}>
        <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0 }}>
          {L.v
            ? <line x1={cx - divLen} x2={cx + divLen} y1={cy} y2={cy} stroke={INK.line} strokeWidth={1.5} />
            : <line x1={cx} x2={cx} y1={cy - divLen} y2={cy + divLen} stroke={INK.line} strokeWidth={1.5} />}
          {lines}
          {shapes}
          {pt > 0 && <circle cx={cx} cy={cy} r={5} fill={INK.t1} opacity={pt} />}
        </svg>
      </Blur>
      {lab(-1)}
      {lab(1)}
      <div style={{ position: "absolute", left: 0, right: 0, top: L.v ? L.h - L.safe.bottom - 40 : L.h - 210, display: "flex", flexDirection: L.v ? "column" : "row", gap: L.v ? 0 : 20, justifyContent: "center", alignItems: "center", opacity: 1 - prog(f, C.hold + 40, 24) }}>
        {(L.v ? ["Two sides of", "the same problem."] : ["Two sides of the", "same problem."]).map((t, i) => (
          <MaskLine key={i} f={f} at={C.text + i * 6} dur={34}><Display size={L.v ? 76 : 64} color={i ? INK.t1 : INK.muted}>{t}</Display></MaskLine>
        ))}
      </div>
      {/* stillness detail: a slow scan tick in the empty middle while nothing connects */}
      <div style={{ position: "absolute", left: L.v ? L.safe.left : cx - 60, top: L.v ? cy + 18 : cy + (L.v ? 0 : 230), opacity: prog(f, 70, 20) * (1 - prog(f, C.silence - 20, 20)) * (0.7 + 0.3 * Math.sin(f / 8 + hash(3))) }}>
        <Eyebrow size={L.v ? 18 : 14} color={INK.faint}>No connection</Eyebrow>
      </div>
    </Layer>
  );
};

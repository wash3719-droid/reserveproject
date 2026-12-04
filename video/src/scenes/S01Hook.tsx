import React from "react";
import { INK } from "../config/brand";
import { CUE } from "../config/timing";
import { EASE, mix, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { Display, Eyebrow, Grid, Layer, MaskLine } from "../components/primitives";

const C = CUE.hook;

/** Orthogonal path: straight line that folds into a stepped, convoluted route ("never simple"). */
const XS = [-1, -0.78, -0.62, -0.4, -0.22, 0.02, 0.18, 0.4, 0.56, 0.78, 1];
const YS = [0, -0.9, -0.9, 0.55, 0.55, -1.2, 0.3, 0.3, -0.6, 0.8, 0];
function routePoints(half: number, amp: number, fold: number, squeeze: number) {
  const pts: [number, number][] = [];
  for (let k = 0; k < XS.length * 2 - 1; k++) {
    const xi = Math.ceil(k / 2), yi = Math.floor(k / 2);
    const x = XS[xi] * half * mix(1, 0.62, squeeze);
    const y = YS[yi] * amp * fold;
    pts.push([x, y]);
  }
  return pts;
}

export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const cx = L.w / 2, cy = L.h / 2;
  const size = L.v ? 104 : 118;
  const lineY = L.v ? cy + 150 : cy + 96;

  // the liquidity line: draws from centre, later folds into a stepped route
  const draw = prog(f, C.line, 44, EASE.expoOut);
  const fold = prog(f, C.simple - 6, 34, EASE.inOut);
  const squeeze = prog(f, C.simple - 6, 40, EASE.inOut);
  const half = (L.v ? 400 : 640) * draw;
  const pts = routePoints(half, L.v ? 50 : 52, fold, squeeze);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${(cx + x).toFixed(2)} ${(lineY + y).toFixed(2)}`).join(" ");
  const exit = prog(f, C.fold, 30, EASE.expoIn);
  const lineColor = fold > 0 ? mixColor(fold) : INK.accent;

  // line 1 and line 2 of the script
  const l1 = L.v
    ? [["Every token", C.w1], ["needs liquidity.", C.w2]] as const
    : [["Every token", C.w1], ["needs", C.w2], ["liquidity.", C.w3]] as const;
  const l2 = L.v ? ["But accessing it", "has never", "been simple."] : ["But accessing it", "has never been simple."];

  return (
    <Layer>
      <Grid w={L.w} h={L.h} step={L.v ? 90 : 96} p={prog(f, 0, 90, EASE.quintOut)} o={0.5 * (1 - exit)} />
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top - (L.v ? 40 : 0), opacity: prog(f, 18, 30) * (1 - prog(f, C.fold, 20)) }}>
        <Eyebrow size={L.v ? 22 : 17}>Liquidity infrastructure / Solana</Eyebrow>
      </div>

      {/* script line 1 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lineY - (L.v ? 330 : 200), display: "flex", flexDirection: L.v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: L.v ? 0 : size * 0.26 }}>
        {l1.map(([w, at], i) => (
          <MaskLine key={i} f={f} at={at} dur={34} out={C.swap + i * 3} outDur={20}>
            <Display size={size} color={w === "liquidity." || w === "needs liquidity." ? INK.t1 : INK.t1}>{w}</Display>
          </MaskLine>
        ))}
      </div>

      {/* script line 2 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lineY - (L.v ? 430 : 300), display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 }}>
        {l2.map((w, i) => (
          <MaskLine key={i} f={f} at={C.swap + 10 + i * 8} dur={34} out={C.fold + i * 3} outDur={20}>
            <Display size={size * 0.86} color={i === l2.length - 1 ? INK.t1 : INK.muted}>{w}</Display>
          </MaskLine>
        ))}
      </div>

      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, opacity: 1 - exit }}>
        <path d={d} fill="none" stroke={lineColor} strokeWidth={2} strokeLinejoin="miter" />
        {/* the route's corners become nodes as it folds: they carry into the next scene */}
        {fold > 0.6 && pts.filter((_, i) => i % 2 === 1).map(([x, y], i) => {
          const s = 7 * prog(f, C.simple + 20 + i * 2, 16, EASE.lock);
          return <rect key={i} x={cx + x - s / 2} y={lineY + y - s / 2} width={s} height={s} fill={INK.bg} stroke={INK.muted} strokeWidth={1.5} />;
        })}
        {draw > 0 && draw < 1 && fold === 0 && <>
          <circle cx={cx - half} cy={lineY} r={3} fill={INK.accent} />
          <circle cx={cx + half} cy={lineY} r={3} fill={INK.accent} />
        </>}
      </svg>
    </Layer>
  );
};

function mixColor(t: number) {
  // accent → muted as the path becomes complicated
  const a = [0x7e, 0xe5, 0xb0], b = [0x93, 0x99, 0x93];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

import React from "react";
import { INK, MONO } from "../config/brand";
import { BRAND } from "../config/copy";
import { CUE } from "../config/timing";
import { NEW_CAMPAIGN, usd } from "../data/demo";
import { EASE, mix, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { Blur, Display, Eyebrow, Layer, Mark, MaskLine, PreviewTag } from "../components/primitives";

const C = CUE.infra;
export const infraAxisY = (v: boolean) => (v ? 820 : 470);

type Pt = [number, number];
const qb = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

/** A capital-flow path: drawn on, then carries evenly spaced particles at a constant rate. */
const Flow: React.FC<{ f: number; at: number; a: Pt; c: Pt; b: Pt; color: string; label: string; labelAt?: Pt; dim?: number; count?: number; speed?: number; size: number }> = ({ f, at, a, c, b, color, label, labelAt, dim = 0, count = 7, speed = 0.006, size }) => {
  const draw = prog(f, at, 40, EASE.inOut);
  if (draw <= 0) return null;
  const N = 48;
  const pts: string[] = [];
  for (let i = 0; i <= N * draw; i++) { const p = qb(a, c, b, i / N); pts.push(`${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`); }
  const parts: React.ReactNode[] = [];
  const live = prog(f, at + 26, 20);
  for (let k = 0; k < count; k++) {
    const t = ((f - at) * speed + k / count) % 1;
    if (t > draw) continue;
    const p = qb(a, c, b, t);
    const fadeEnds = Math.min(1, t * 8, (1 - t) * 8);
    parts.push(<rect key={k} x={p[0] - size / 2} y={p[1] - size / 2} width={size} height={size} rx={1} fill={color} opacity={live * fadeEnds * (1 - dim * 0.7)} />);
  }
  const mid = labelAt ?? qb(a, c, b, 0.5);
  return (
    <g opacity={1 - dim * 0.6}>
      <path d={pts.join(" ")} fill="none" stroke={color} strokeWidth={1.25} opacity={0.45} strokeDasharray="1 7" strokeLinecap="round" />
      {parts}
      <text x={mid[0]} y={mid[1]} textAnchor="middle" fontFamily={MONO} fontSize={size * 2.6} letterSpacing="0.08em" fill={color === INK.accent ? INK.accent : INK.muted} opacity={prog(f, at + 18, 24)}>{label.toUpperCase()}</text>
    </g>
  );
};

export const Infra: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const y0 = infraAxisY(L.v);
  const xs = L.v ? [190, 540, 890] : [380, 960, 1540];
  const out = prog(f, C.out, 30, EASE.inOut);
  const nodeIn = (i: number) => prog(f, 6 + i * 6, 26, EASE.lock);
  const xP = mix(xs[0], xs[1], out), xC = mix(xs[2], xs[1], out);
  const P: Pt = [xP, y0], R: Pt = [xs[1], y0], Cp: Pt = [xC, y0];
  const M: Pt = [xs[1], y0 + (L.v ? 200 : 190)];
  const nodeS = L.v ? 96 : 84, rS = L.v ? 150 : 140;
  const lift = L.v ? 150 : 130;
  const ps = L.v ? 8 : 6;

  // the incoming accent axis contracts into the node row
  const axisP = prog(f, 0, 30, EASE.inOut);
  const axisHalf = mix(L.w / 2, (xs[2] - xs[0]) / 2, axisP);

  // chain of blocks along the axis for "On-chain infrastructure"
  const blocksN = L.v ? 16 : 26;
  const chainP = (i: number) => prog(f, C.chain + i * 1.6, 14, EASE.lock);
  const sweep = ((f - C.chain - 40) / 70) * (blocksN + 6) - 3;

  const dimDiagram = 0;
  const flowsFade = 1 - out;

  const ledger = [["LP-01", 20000], ["LP-02", 8500], ["LP-03", 12000], ["LP-04", 5000]] as const;

  const statements = ["Defined terms.", "Transparent commitments.", "On-chain infrastructure."];
  const stAt = [C.terms, C.commits, C.chain];
  const curIdx = stAt.filter((a) => f >= a).length - 1;
  const textX = L.safe.left, textY = L.v ? 1240 : 790, textS = L.v ? 66 : 58;

  return (
    <Layer>
      <Blur speed={(prog(f + 0.5, C.out, 30, EASE.inOut) - prog(f - 0.5, C.out, 30, EASE.inOut)) * 300} style={{ position: "absolute", inset: 0 }}>
        <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0 }}>
          {/* axis */}
          <line x1={L.w / 2 - axisHalf} x2={L.w / 2 + axisHalf} y1={y0} y2={y0} stroke={axisP < 1 ? INK.accent : INK.line} strokeWidth={mix(1.5, 1, axisP)} opacity={(1 - out) * (f < C.chain ? 1 : 1 - chainP(0))} />
          {/* chain of blocks replaces the axis */}
          {f >= C.chain && Array.from({ length: blocksN }).map((_, i) => {
            const x0 = xs[0] + 50, x1 = xs[2] - 50;
            const bw = (x1 - x0) / blocksN;
            const p = chainP(i);
            const lit = Math.max(0, 1 - Math.abs(i - sweep) / 2.5);
            const xx = x0 + i * bw + 3;
            if (Math.abs(xx + bw / 2 - xs[1]) < rS / 2 + 8) return null;
            return <rect key={i} x={mix(xx, xs[1], out)} y={y0 - 5 * p} width={(bw - 6) * p * (1 - out)} height={10 * p} rx={1.5} fill={lit > 0 ? INK.accent : INK.surface2} fillOpacity={lit > 0 ? 0.3 + 0.7 * lit : 1} stroke={INK.faint} strokeWidth={1} />;
          })}
          <g opacity={flowsFade}>
            <Flow f={f} at={C.flowA} a={[P[0] + nodeS / 2, y0 - 10]} c={[(P[0] + R[0]) / 2, y0 - lift * 1.4]} b={[R[0] - rS / 2, y0 - 16]} color={INK.t2} label="Reward budget" labelAt={[(P[0] + R[0]) / 2, y0 - lift * 0.86]} size={ps} dim={dimDiagram} />
            <Flow f={f} at={C.flowB} a={[Cp[0] - nodeS / 2, y0 + 10]} c={[(Cp[0] + R[0]) / 2, y0 + lift * 1.4]} b={[R[0] + rS / 2, y0 + 16]} color={INK.t1} label="Liquidity" labelAt={[(Cp[0] + R[0]) / 2, y0 + lift * 0.62 + 30]} size={ps} />
            <Flow f={f} at={C.flowC} a={[R[0] + rS / 2, y0 - 16]} c={[(Cp[0] + R[0]) / 2, y0 - lift * 1.4]} b={[Cp[0] - nodeS / 2, y0 - 10]} color={INK.accent} label="Incentives" labelAt={[(Cp[0] + R[0]) / 2, y0 - lift * 0.86]} size={ps} count={9} />
            <Flow f={f} at={C.flowC + 30} a={[R[0], y0 + rS / 2]} c={[R[0], (y0 + M[1]) / 2]} b={[M[0], M[1] - 30]} color={INK.t1} label="" size={ps} count={4} speed={0.012} />
          </g>
          {/* market depth node */}
          <g opacity={prog(f, C.flowC + 50, 24) * flowsFade}>
            <rect x={M[0] - 60} y={M[1] - 28} width={120} height={56} rx={8} fill={INK.bg} stroke={INK.line} />
            {Array.from({ length: 9 }).map((_, i) => {
              const h = (4 + Math.abs(4 - i) * 3.2) * prog(f, C.flowC + 60 + i * 2, 30, EASE.quintOut);
              return <rect key={i} x={M[0] - 44 + i * 10} y={M[1] + 14 - h} width={6} height={h} fill={i === 4 ? INK.faint : INK.t2} />;
            })}
            <text x={M[0]} y={M[1] + 60} textAnchor="middle" fontFamily={MONO} fontSize={L.v ? 17 : 14} letterSpacing="0.08em" fill={INK.muted}>DEEPER MARKETS</text>
          </g>
          {/* projects node */}
          <g opacity={nodeIn(0)} transform={`translate(${P[0]} ${y0}) scale(${nodeIn(0)})`}>
            <rect x={-nodeS / 2} y={-nodeS / 2} width={nodeS} height={nodeS} rx={14} fill={INK.bg} stroke={INK.t2} strokeWidth={1.5} />
            <rect x={-12} y={-12} width={24} height={24} rx={4} fill="none" stroke={INK.t2} strokeWidth={1.5} />
          </g>
          {/* capital providers node */}
          <g opacity={nodeIn(2)} transform={`translate(${Cp[0]} ${y0}) scale(${nodeIn(2)})`}>
            <circle r={nodeS / 2} fill={INK.bg} stroke={INK.t2} strokeWidth={1.5} />
            <circle r={12} fill="none" stroke={INK.t2} strokeWidth={1.5} />
          </g>
          <g opacity={(1 - out) * prog(f, 24, 20)}>
            <text x={xs[0]} y={y0 + nodeS / 2 + (L.v ? 44 : 40)} textAnchor="middle" fontFamily={MONO} fontSize={L.v ? 18 : 15} letterSpacing="0.08em" fill={INK.muted}>PROJECTS</text>
            <text x={xs[2]} y={y0 + nodeS / 2 + (L.v ? 44 : 40)} textAnchor="middle" fontFamily={MONO} fontSize={L.v ? 18 : 15} letterSpacing="0.08em" fill={INK.muted}>{L.v ? "CAPITAL" : "CAPITAL PROVIDERS"}</text>
          </g>
        </svg>
        {/* Reserve: the campaign layer in the middle */}
        <div style={{ position: "absolute", left: R[0] - rS / 2, top: y0 - rS / 2, width: rS, height: rS, borderRadius: 22, background: INK.bg, border: `1.5px solid ${INK.t1}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${nodeIn(1) * mix(1, 1.08, out)})` }}>
          <Mark size={rS * 0.5} accent={1} />
        </div>

        {/* defined terms: the campaign's term sheet */}
        <div style={{ position: "absolute", left: L.v ? L.w / 2 - 230 : R[0] - 200, top: L.v ? 330 : 104, width: L.v ? 480 : 440, opacity: prog(f, C.terms + 4, 20) * (1 - out), transform: `translateY(${(1 - prog(f, C.terms + 4, 30, EASE.expoOut)) * 20}px)`, border: `1px solid ${INK.line}`, borderRadius: 12, background: "rgba(16,18,16,0.92)", padding: "16px 20px" }}>
          <Eyebrow size={L.v ? 16 : 13} style={{ marginBottom: 8 }}>VALE / USDC · terms · demo</Eyebrow>
          {([["Target liquidity", usd(NEW_CAMPAIGN.target)], ["Reward budget", `${usd(NEW_CAMPAIGN.reward)} · USDC`], ["Duration", `${NEW_CAMPAIGN.days} days`], ["Min. commitment period", "14 days"]] as const).map(([k, v], i) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderTop: i ? `1px solid ${INK.line2}` : "none", opacity: prog(f, C.terms + 10 + i * 6, 16), fontFamily: MONO, fontSize: L.v ? 21 : 18 }}>
              <span style={{ color: INK.muted }}>{k}</span><span style={{ color: INK.t1 }}>{v}</span>
            </div>
          ))}
        </div>

        {/* transparent commitments: a public ledger beside the capital side */}
        <div style={{ position: "absolute", left: L.v ? 670 : xs[2] - 170, top: L.v ? 1000 : y0 + 110, width: L.v ? 340 : 370, opacity: prog(f, C.commits + 2, 20) * (1 - out) }}>
          <Eyebrow size={L.v ? 16 : 13} style={{ marginBottom: 6 }}>Commitments · public · demo</Eyebrow>
          {ledger.map(([id, v], i) => {
            const p = prog(f, C.commits + 8 + i * 9, 18, EASE.expoOut);
            return (
              <div key={id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: `1px solid ${INK.line2}`, opacity: p, transform: `translateX(${(1 - p) * 16}px)`, fontFamily: MONO, fontSize: L.v ? 20 : 17 }}>
                <span style={{ color: INK.muted }}>{id}</span><span style={{ color: i === 3 ? INK.accent : INK.t2 }}>{usd(v)}</span>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: xs[0] - (L.v ? 100 : 80), top: y0 + nodeS / 2 + (L.v ? 70 : 64), opacity: prog(f, C.chain + 30, 20) * (1 - out) }}>
          <Eyebrow size={L.v ? 15 : 13} color={INK.faint}>On-chain record · Solana</Eyebrow>
        </div>
      </Blur>

      {/* statements: each arrives, the previous one steps back */}
      <div style={{ position: "absolute", left: textX, top: textY, opacity: 1 - prog(f, C.out - 10, 20) }}>
        {(f < C.terms) ? (
          <div style={{ display: "flex", flexDirection: L.v ? "column" : "row", gap: L.v ? 0 : 18 }}>
            {(L.v ? ["Incentives connect", "the two."] : ["Incentives connect the two."]).map((t, i) => (
              <MaskLine key={i} f={f} at={C.flowC - 60 + i * 8 + 30} dur={30} out={C.terms - 22} outDur={16}><Display size={textS}>{t}</Display></MaskLine>
            ))}
          </div>
        ) : statements.map((t, i) => (
          <MaskLine key={t} f={f} at={stAt[i]} dur={30}>
            <Display size={textS} color={i === curIdx ? INK.t1 : INK.faint}>{t}</Display>
          </MaskLine>
        ))}
      </div>
      <PreviewTag x={L.v ? 60 : 40} y={L.v ? 1520 : 1080 - 64} text={`${BRAND.previewLabel} · Illustrative`} size={L.v ? 20 : 15} opacity={prog(f, 20, 20) * (1 - out)} anchor={L.v ? "left" : "right"} />
    </Layer>
  );
};

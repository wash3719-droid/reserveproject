"use client";

import { useReducedMotion } from "framer-motion";
import { useState } from "react";

const PROJECTS = [
  { sym: "KITE", quote: "USDC", hue: 160, meta: "60d campaign", target: "250K" },
  { sym: "AURA", quote: "SOL", hue: 38, meta: "90d campaign", target: "500K" },
  { sym: "MERID", quote: "USDC", hue: 210, meta: "30d campaign", target: "150K" },
];
const PROVIDERS = ["LP·01", "LP·02", "LP·03", "LP·04"];

const P = { x: 40, w: 224, h: 62, cy: [100, 190, 280] };
const CORE = { x: 492, y: 54, w: 216, h: 272 };
const L = { x: 936, w: 224, h: 46, cy: [88, 156, 224, 292] };

const coreL = CORE.x;
const coreR = CORE.x + CORE.w;
const pR = P.x + P.w;

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

// Capital: providers → Reserve → project pools. Incentives travel the other way.
const capitalIn = L.cy.map((cy, i) => curve(L.x, cy - 6, coreR, 150 + i * 26 - 6));
const capitalOut = P.cy.map((cy, i) => curve(coreL, 160 + i * 30 - 8, pR, cy - 8));
const rewardsIn = P.cy.map((cy, i) => curve(pR, cy + 9, coreL, 172 + i * 30 + 6));
const rewardsOut = L.cy.map((cy, i) => curve(coreR, 162 + i * 26 + 6, L.x, cy + 8));

export function FlowDiagram() {
  const reduce = useReducedMotion();
  const [focus, setFocus] = useState<number | null>(null);
  const dim = (i: number) => (focus === null || focus === i ? 1 : 0.18);

  return (
    <svg viewBox="28 0 1144 380" className="h-auto w-full" role="img" aria-labelledby="flow-title flow-desc">
      <title id="flow-title">How liquidity moves through Reserve</title>
      <desc id="flow-desc">
        Capital providers commit liquidity to Reserve, which routes it to project liquidity campaigns. Projects fund reward budgets, which Reserve distributes back to
        providers.
      </desc>

      {/* Column labels */}
      <g className="font-mono" fontSize="10.5" letterSpacing="0.9" fill="#5f655f">
        <text x={P.x} y={34}>01 — PROJECTS</text>
        <text x={CORE.x} y={34}>02 — PROTOCOL</text>
        <text x={L.x} y={34}>03 — CAPITAL PROVIDERS</text>
      </g>

      {/* Flows */}
      <g fill="none" strokeWidth="1">
        {capitalOut.map((d, i) => (
          <g key={`co${i}`} style={{ opacity: dim(i), transition: "opacity .3s" }}>
            <path d={d} stroke="#2c312c" />
            <path d={d} stroke="#c9ccc8" strokeOpacity="0.55" className="flow flow-slow" />
          </g>
        ))}
        {rewardsIn.map((d, i) => (
          <g key={`ri${i}`} style={{ opacity: dim(i), transition: "opacity .3s" }}>
            <path d={d} stroke="#1f3a2c" />
            <path d={d} stroke="#7ee5b0" strokeOpacity="0.8" className="flow" />
          </g>
        ))}
        {capitalIn.map((d, i) => (
          <g key={`ci${i}`} style={{ opacity: focus === null ? 1 : 0.45, transition: "opacity .3s" }}>
            <path d={d} stroke="#2c312c" />
            <path d={d} stroke="#c9ccc8" strokeOpacity="0.55" className="flow flow-slow" />
          </g>
        ))}
        {rewardsOut.map((d, i) => (
          <g key={`ro${i}`} style={{ opacity: focus === null ? 1 : 0.45, transition: "opacity .3s" }}>
            <path d={d} stroke="#1f3a2c" />
            <path d={d} stroke="#7ee5b0" strokeOpacity="0.8" className="flow" />
          </g>
        ))}
      </g>

      {/* Travelling packets (omitted for reduced motion) */}
      {!reduce && (
        <g>
          {capitalIn.map((d, i) => (
            <circle key={`pci${i}`} r="2.2" fill="#f5f5f3">
              <animateMotion dur={`${4.6 + i * 0.4}s`} begin={`-${i * 0.9}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
          {capitalOut.map((d, i) => (
            <circle key={`pco${i}`} r="2.2" fill="#f5f5f3" style={{ opacity: dim(i) }}>
              <animateMotion dur={`${4.2 + i * 0.5}s`} begin={`-${0.6 + i * 1.1}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
          {rewardsOut.map((d, i) => (
            <circle key={`pro${i}`} r="2.2" fill="#7ee5b0">
              <animateMotion dur={`${5 + i * 0.3}s`} begin={`-${1.2 + i * 0.7}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
        </g>
      )}

      {/* Projects */}
      {PROJECTS.map((p, i) => {
        const y = P.cy[i] - P.h / 2;
        return (
          <g
            key={p.sym}
            onMouseEnter={() => setFocus(i)}
            onMouseLeave={() => setFocus(null)}
            style={{ opacity: focus === null || focus === i ? 1 : 0.5, transition: "opacity .3s" }}
          >
            <rect x={P.x} y={y} width={P.w} height={P.h} rx="8" fill="#101210" stroke={focus === i ? "#3f4a43" : "#252925"} />
            <circle cx={P.x + 28} cy={P.cy[i]} r="12" fill={`hsl(${p.hue} 14% 16%)`} stroke={`hsl(${p.hue} 16% 26%)`} />
            <text x={P.x + 28} y={P.cy[i] + 4} textAnchor="middle" className="font-mono" fontSize="11" fill={`hsl(${p.hue} 38% 78%)`}>
              {p.sym[0]}
            </text>
            <text x={P.x + 50} y={P.cy[i] - 3} fontSize="13" fill="#f5f5f3" letterSpacing="-0.2">
              {p.sym} / {p.quote}
            </text>
            <text x={P.x + 50} y={P.cy[i] + 14} className="font-mono" fontSize="10" fill="#939993">
              {p.meta}
            </text>
            <text x={P.x + P.w - 16} y={P.cy[i] + 4} textAnchor="end" className="font-mono" fontSize="11" fill="#c9ccc8">
              {p.target}
            </text>
          </g>
        );
      })}

      {/* Reserve core */}
      <g>
        <rect x={CORE.x} y={CORE.y} width={CORE.w} height={CORE.h} rx="10" fill="#0c0e0c" stroke="#3a403a" />
        <g transform={`translate(${CORE.x + 18} ${CORE.y + 18})`}>
          <rect x="0.75" y="0.75" width="16.5" height="16.5" rx="4.2" fill="none" stroke="#f5f5f3" strokeWidth="1.5" />
          <rect x="4.2" y="5.8" width="5.4" height="1.8" rx=".6" fill="#7ee5b0" />
          <rect x="4.2" y="8.8" width="7.5" height="1.8" rx=".6" fill="#f5f5f3" />
          <rect x="4.2" y="11.8" width="9.6" height="1.8" rx=".6" fill="#f5f5f3" />
        </g>
        <text x={CORE.x + 46} y={CORE.y + 31} fontSize="14" fill="#f5f5f3" letterSpacing="-0.4">
          reserve
        </text>
        <circle cx={CORE.x + CORE.w - 22} cy={CORE.y + 27} r="3" fill="#7ee5b0" className="pulse-soft" />
        {[
          ["Campaign vaults", "reward budgets held"],
          ["Commitment registry", "positions · durations"],
          ["Reward ledger", "accrual · settlement"],
        ].map(([t, s], i) => {
          const y = CORE.y + 56 + i * 70;
          return (
            <g key={t}>
              <line x1={CORE.x} x2={CORE.x + CORE.w} y1={y} y2={y} stroke="#252925" />
              <text x={CORE.x + 18} y={y + 30} fontSize="12.5" fill="#f5f5f3" letterSpacing="-0.2">
                {t}
              </text>
              <text x={CORE.x + 18} y={y + 48} className="font-mono" fontSize="10" fill="#939993">
                {s}
              </text>
            </g>
          );
        })}
      </g>

      {/* Providers */}
      {PROVIDERS.map((name, i) => {
        const y = L.cy[i] - L.h / 2;
        return (
          <g key={name}>
            <rect x={L.x} y={y} width={L.w} height={L.h} rx="8" fill="#101210" stroke="#252925" />
            <g transform={`translate(${L.x + 16} ${L.cy[i] - 6})`} fill="#939993">
              <rect x="0" y="8" width="3" height="4" rx=".5" />
              <rect x="5" y="4" width="3" height="8" rx=".5" />
              <rect x="10" y="0" width="3" height="12" rx=".5" />
            </g>
            <text x={L.x + 42} y={L.cy[i] + 4} className="font-mono" fontSize="11" fill="#c9ccc8">
              {name}
            </text>
            <text x={L.x + L.w - 16} y={L.cy[i] + 4} textAnchor="end" className="font-mono" fontSize="10" fill="#5f655f">
              commit · earn
            </text>
          </g>
        );
      })}

      {/* Legend */}
      <g className="font-mono" fontSize="10" fill="#939993" transform="translate(40 352)">
        <line x1="0" x2="22" y1="-3" y2="-3" stroke="#c9ccc8" strokeOpacity="0.6" strokeDasharray="2 4" />
        <text x="30" y="0">LIQUIDITY</text>
        <line x1="110" x2="132" y1="-3" y2="-3" stroke="#7ee5b0" strokeDasharray="2 4" />
        <text x="140" y="0">INCENTIVES</text>
      </g>
    </svg>
  );
}

/** Compact vertical variant for narrow screens. */
export function FlowDiagramCompact() {
  const reduce = useReducedMotion();
  const cols = [60, 180, 300];
  const down = cols.map((x) => `M${x} 74 C${x} 120, 180 110, 180 150`);
  const up = cols.map((x) => `M180 250 C180 290, ${x} 280, ${x} 326`);
  return (
    <svg viewBox="0 0 360 400" className="h-auto w-full" role="img" aria-label="Projects fund campaigns through Reserve; providers commit capital and earn incentives.">
      <g className="font-mono" fontSize="9.5" letterSpacing="0.8" fill="#5f655f">
        <text x="12" y="18">01 — PROJECTS</text>
        <text x="12" y="392">03 — CAPITAL PROVIDERS</text>
      </g>
      {["KITE", "AURA", "MERID"].map((s, i) => (
        <g key={s}>
          <rect x={cols[i] - 50} y="32" width="100" height="42" rx="7" fill="#101210" stroke="#252925" />
          <text x={cols[i]} y="57" textAnchor="middle" fontSize="12" fill="#f5f5f3">
            {s}
          </text>
        </g>
      ))}
      <g fill="none" strokeWidth="1">
        {down.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#1f3a2c" />
            <path d={d} stroke="#7ee5b0" className="flow" />
          </g>
        ))}
        {up.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#2c312c" />
            <path d={d} stroke="#c9ccc8" strokeOpacity="0.55" className="flow-rev flow-slow" />
          </g>
        ))}
      </g>
      {!reduce &&
        up.map((d, i) => (
          <circle key={i} r="2" fill="#f5f5f3">
            <animateMotion dur={`${3.6 + i * 0.5}s`} begin={`-${i * 0.8}s`} repeatCount="indefinite" path={d} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
          </circle>
        ))}
      <rect x="70" y="150" width="220" height="100" rx="9" fill="#0c0e0c" stroke="#3a403a" />
      <text x="90" y="178" fontSize="13" fill="#f5f5f3">
        reserve
      </text>
      <circle cx="270" cy="174" r="2.6" fill="#7ee5b0" className="pulse-soft" />
      <line x1="70" x2="290" y1="192" y2="192" stroke="#252925" />
      <text x="90" y="214" className="font-mono" fontSize="9.5" fill="#939993">
        vaults · registry · ledger
      </text>
      <text x="90" y="232" className="font-mono" fontSize="9.5" fill="#5f655f">
        on-chain programs (planned)
      </text>
      {["LP·01", "LP·02", "LP·03"].map((s, i) => (
        <g key={s}>
          <rect x={cols[i] - 50} y="326" width="100" height="42" rx="7" fill="#101210" stroke="#252925" />
          <text x={cols[i]} y="351" textAnchor="middle" className="font-mono" fontSize="11" fill="#c9ccc8">
            {s}
          </text>
        </g>
      ))}
    </svg>
  );
}

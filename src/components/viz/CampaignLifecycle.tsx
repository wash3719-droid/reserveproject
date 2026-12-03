"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

const X0 = 48;
const X1 = 1112;
const phases = [
  { x: X0, label: "Campaign created", sub: "terms defined" },
  { x: 220, label: "Budget funded", sub: "escrowed on-chain" },
  { x: 380, label: "Window opens", sub: "commitments accepted" },
  { x: 960, label: "Campaign ends", sub: "accrual stops" },
  { x: X1, label: "Settlement", sub: "withdraw + claim" },
];

// Liquidity committed over time, approaching the target line.
const committed =
  "M380 150 C420 148, 440 128, 480 122 S560 112, 600 100 S700 88, 740 84 S840 74, 880 72 S940 70, 960 70 L1112 70";
const committedArea = `${committed} L1112 150 L380 150 Z`;
// Reward budget held in escrow, released linearly across the window.
const escrow = "M220 196 L380 196 L960 262 L1112 262";
const distributed = "M380 262 L960 196 L1112 196";

export function CampaignLifecycle() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const drawn = reduce || inView;

  const draw = (delay: number) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: drawn ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { duration: 1.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <svg ref={ref} viewBox="0 0 1160 340" className="h-auto w-full min-w-[720px]" role="img" aria-labelledby="lc-title lc-desc">
      <title id="lc-title">Illustrative campaign lifecycle</title>
      <desc id="lc-desc">
        A project funds a reward budget into escrow. During the campaign window, provider commitments rise toward the target while the escrowed budget is
        released to participants over time. At the end, positions settle and can be withdrawn.
      </desc>

      {/* lane labels */}
      <g className="font-mono" fontSize="10" letterSpacing="0.8" fill="#5f655f">
        <text x={X0} y={28}>LIQUIDITY COMMITTED</text>
        <text x={X0} y={186}>REWARD BUDGET</text>
      </g>

      {/* phase rules */}
      {phases.map((p) => (
        <line key={p.x} x1={p.x} x2={p.x} y1={40} y2={276} stroke="#1d211d" />
      ))}
      <line x1={X0} x2={X1} y1={150} y2={150} stroke="#252925" />
      <line x1={X0} x2={X1} y1={262} y2={262} stroke="#252925" />

      {/* target */}
      <line x1={380} x2={X1} y1={64} y2={64} stroke="#939993" strokeDasharray="3 5" />
      <text x={X1} y={56} textAnchor="end" className="font-mono" fontSize="10" fill="#939993">
        TARGET
      </text>

      <motion.path d={committedArea} fill="#7ee5b0" initial={reduce ? false : { opacity: 0 }} animate={drawn ? { opacity: 0.07 } : undefined} transition={{ duration: 1.2, delay: 0.9 }} />
      <motion.path d={committed} fill="none" stroke="#f5f5f3" strokeWidth="1.25" {...draw(0.1)} />

      <motion.path d={escrow} fill="none" stroke="#939993" strokeWidth="1.25" {...draw(0.4)} />
      <motion.path d={distributed} fill="none" stroke="#7ee5b0" strokeWidth="1.25" {...draw(0.6)} />
      <g className="font-mono" fontSize="10">
        <text x={392} y={190} fill="#939993">
          held in escrow
        </text>
        <text x={X1} y={188} textAnchor="end" fill="#7ee5b0">
          distributed to providers
        </text>
      </g>

      {/* phase markers */}
      {phases.map((p, i) => (
        <g key={p.label}>
          <circle cx={p.x} cy={276} r="3.5" fill={i === 2 ? "#7ee5b0" : "#080908"} stroke={i === 2 ? "#7ee5b0" : "#939993"} />
          <text x={p.x} y={302} textAnchor={i === 0 ? "start" : i === phases.length - 1 ? "end" : "middle"} fontSize="12.5" fill="#f5f5f3">
            {p.label}
          </text>
          <text
            x={p.x}
            y={320}
            textAnchor={i === 0 ? "start" : i === phases.length - 1 ? "end" : "middle"}
            className="font-mono"
            fontSize="10"
            fill="#939993"
          >
            {p.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

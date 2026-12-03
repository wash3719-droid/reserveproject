"use client";

import { useDemo } from "./store";

export function DemoBanner() {
  const { clockOffsetDays, advanceClock, resetDemo, hydrated } = useDemo();
  return (
    <div className="border-b border-[#2a2718] bg-[#11100b]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-4 py-2.5 text-[12.5px] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-[#cfc5a5]">
          <span className="mr-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-warn">Demonstration mode</span>
          Markets, balances and transactions are simulated in your browser. Nothing is submitted to Solana.
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#a79d7f]">
          <span>
            Demo clock <span className="text-warn">{hydrated ? `+${clockOffsetDays}d` : "+0d"}</span>
          </span>
          <button onClick={() => advanceClock(1)} className="rounded px-1.5 py-0.5 hover:bg-[#1d1b12] hover:text-warn">
            +1 day
          </button>
          <button onClick={() => advanceClock(7)} className="rounded px-1.5 py-0.5 hover:bg-[#1d1b12] hover:text-warn">
            +7 days
          </button>
          <button
            onClick={() => {
              if (window.confirm("Reset demo? This clears your demo wallet, positions and campaigns.")) resetDemo();
            }}
            className="rounded px-1.5 py-0.5 hover:bg-[#1d1b12] hover:text-warn"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

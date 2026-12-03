"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Market, MarketStatus } from "@/lib/markets/types";
import { demoEpoch, fillRatio, indicativeRate, marketWindow } from "@/lib/markets/demo";
import { formatDate, formatPct, formatUsd } from "@/lib/format";
import { PairIcon } from "@/components/ui/TokenIcon";
import { Progress } from "@/components/ui/Progress";
import { DemoTag, StatusPill } from "@/components/ui/Status";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { useMounted } from "@/hooks/useMounted";

export function MarketDrawer({ market, status, onClose }: { market: Market | null; status?: MarketStatus; onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();

  useEffect(() => {
    if (!market) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [market, onClose]);

  return (
    <AnimatePresence>
      {market && status && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[60] bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-[460px] flex-col border-l border-line bg-bg-2"
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <DrawerBody market={market} status={status} mounted={mounted} onClose={onClose} closeRef={closeRef} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DrawerBody({
  market: m,
  status,
  mounted,
  onClose,
  closeRef,
}: {
  market: Market;
  status: MarketStatus;
  mounted: boolean;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const fill = fillRatio(m);
  const win = mounted ? marketWindow(m, demoEpoch()) : null;
  const terms: [string, string][] = [
    ["Target liquidity", formatUsd(m.target)],
    ["Remaining capacity", formatUsd(Math.max(0, m.target - m.committed))],
    ["Reward budget", `${formatUsd(m.rewardBudget)} in ${m.rewardToken}`],
    ["Campaign duration", `${m.durationDays} days`],
    ["Minimum commitment period", `${m.lockDays} days`],
    ["Minimum commitment", formatUsd(m.minCommitment)],
    ["Pool", `${m.poolType} · ${(m.feeTierBps / 100).toFixed(2)}% fee`],
    ["Providers", String(m.providers)],
  ];

  return (
    <>
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <DemoTag>Demo market</DemoTag>
        <button ref={closeRef} onClick={onClose} aria-label="Close market details" className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface hover:text-fg">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-8 pt-6">
        <div className="flex items-center gap-3">
          <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={30} />
          <div>
            <h3 id="drawer-title" className="text-[22px] font-medium tracking-[-0.03em]">
              {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
            </h3>
            <p className="text-[12.5px] text-muted">{m.base.name}</p>
          </div>
          <StatusPill status={status} className="ml-auto" />
        </div>
        <p className="mt-5 text-[14.5px] leading-relaxed text-fg-2">{m.summary}</p>

        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <span className="text-[12.5px] text-muted">Liquidity committed</span>
            <span className="num text-[12px] text-muted">{formatPct(fill, 1)} of target</span>
          </div>
          <p className="num mt-2 text-[30px] leading-none tracking-[-0.03em]">{formatUsd(m.committed)}</p>
          <Progress value={fill} muted={status !== "active"} className="mt-4" />
        </div>

        <dl className="mt-8 divide-y divide-line border-y border-line">
          {terms.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[13px] text-muted">{k}</dt>
              <dd className="num text-right text-[13px] text-fg">{v}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-[13px] text-muted">Schedule</dt>
            <dd className="num text-right text-[13px] text-fg">{win ? `${formatDate(win.start)} → ${formatDate(win.end)}` : "—"}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-[8px] border border-line bg-bg p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] text-muted">Indicative incentive rate</span>
            <span className="num text-[15px] text-accent">{formatPct(indicativeRate(m), 1)}</span>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-faint">
            Annualised reward budget divided by target liquidity, assuming the target is met. Excludes trading fees and impermanent loss. Not a forecast or a
            guarantee.
          </p>
        </div>
      </div>

      <div className="flex gap-3 border-t border-line px-6 py-4">
        <ButtonLink href={`/app/market?id=${m.id}`} className="flex-1">
          Open in app <Arrow />
        </ButtonLink>
        <ButtonLink href="/docs/commitments" variant="secondary">
          Terms explained
        </ButtonLink>
      </div>
    </>
  );
}

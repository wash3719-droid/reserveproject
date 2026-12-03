"use client";

import Link from "next/link";
import { Wallet } from "lucide-react";
import { accruedFor, unlockAt, useDemo, useTick } from "@/components/app/store";
import { useOpenWallet } from "@/components/app/WalletContext";
import { EmptyState, PageHeader, StatStrip } from "@/components/app/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/Status";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatDate, formatPct, formatUsd } from "@/lib/format";

const SHADES = ["#7ee5b0", "#c9ccc8", "#939993", "#5f655f", "#3a403a", "#2c312c"];

export default function PortfolioPage() {
  const { hydrated, wallet, balance, positions, markets, now } = useDemo();
  const openWallet = useOpenWallet();
  useTick(2000);

  if (!hydrated) {
    return (
      <div aria-busy="true" className="space-y-6">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-24 w-full rounded-[10px]" />
        <div className="skeleton h-56 w-full rounded-[12px]" />
      </div>
    );
  }

  if (wallet !== "connected") {
    return (
      <div className="space-y-8">
        <PageHeader title="Portfolio" />
        <EmptyState
          icon={<Wallet className="h-4 w-4" />}
          title="Connect a wallet to view your portfolio"
          body="See your balance, committed liquidity, incentives and upcoming unlocks in one place."
          action={<Button onClick={openWallet}>Connect Wallet</Button>}
        />
      </div>
    );
  }

  const t = now();
  const open = positions.filter((p) => !p.withdrawnAt);
  const committed = open.reduce((s, p) => s + p.amount, 0);
  const rows = open
    .map((p) => {
      const m = markets.find((x) => x.id === p.marketId);
      if (!m) return null;
      return { p, m, claimable: Math.max(0, accruedFor(p, m, t) - p.claimed) };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  const claimable = rows.reduce((s, r) => s + r.claimable, 0);
  const claimed = positions.reduce((s, p) => s + p.claimed, 0);

  // Allocation by market
  const alloc = Object.values(
    rows.reduce<Record<string, { label: string; value: number }>>((acc, r) => {
      const k = r.m.id;
      acc[k] = acc[k] ?? { label: `${r.m.base.symbol} / ${r.m.quote}`, value: 0 };
      acc[k].value += r.p.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b.value - a.value);

  const unlocks = rows.filter((r) => unlockAt(r.p) > t).sort((a, b) => unlockAt(a.p) - unlockAt(b.p));

  return (
    <div className="space-y-10">
      <PageHeader title="Portfolio" description="A summary of your demo wallet and positions." actions={<DemoTag>Simulated balances</DemoTag>} />

      <StatStrip
        items={[
          { label: "Wallet balance", value: <AnimatedNumber value={balance} format={(n) => formatUsd(n)} />, hint: "Simulated USDC" },
          { label: "Committed liquidity", value: <AnimatedNumber value={committed} format={(n) => formatUsd(n)} />, hint: `${open.length} open position${open.length === 1 ? "" : "s"}` },
          { label: "Claimable incentives", value: <span className="text-accent">{formatUsd(claimable, { cents: true })}</span>, hint: "Accrues while campaigns are active" },
          { label: "Claimed to date", value: formatUsd(claimed, { cents: true }), hint: "Including withdrawn positions" },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState
          title="Nothing committed yet"
          body="Once you commit liquidity to a campaign, allocation and unlock dates show up here."
          action={<ButtonLink href="/app">Browse markets</ButtonLink>}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="alloc-h" className="rounded-[12px] border border-line p-5 sm:p-6">
            <h2 id="alloc-h" className="eyebrow">
              Allocation
            </h2>
            <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-line" role="img" aria-label="Allocation by market">
              {alloc.map((a, i) => (
                <span key={a.label} style={{ width: `${(a.value / committed) * 100}%`, background: SHADES[i % SHADES.length] }} className="h-full border-r border-bg last:border-r-0" />
              ))}
            </div>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {alloc.map((a, i) => (
                <li key={a.label} className="flex items-center justify-between gap-3 py-3 text-[13.5px]">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-[2px]" style={{ background: SHADES[i % SHADES.length] }} />
                    {a.label}
                  </span>
                  <span className="num text-muted">{formatPct(a.value / committed, 1)}</span>
                  <span className="num w-24 text-right">{formatUsd(a.value)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="unlock-h" className="rounded-[12px] border border-line p-5 sm:p-6">
            <h2 id="unlock-h" className="eyebrow">
              Upcoming unlocks
            </h2>
            {unlocks.length === 0 ? (
              <p className="mt-5 text-[13.5px] text-muted">All open positions are withdrawable.</p>
            ) : (
              <ol className="mt-5 space-y-0">
                {unlocks.map((r) => (
                  <li key={r.p.id} className="relative border-l border-line pb-5 pl-5 last:pb-0">
                    <span aria-hidden="true" className="absolute -left-[4px] top-1 h-[7px] w-[7px] rounded-full border border-muted bg-bg" />
                    <p className="num text-[13px]">{formatDate(unlockAt(r.p))}</p>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {formatUsd(r.p.amount)} · {r.m.base.symbol} / {r.m.quote}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <Link href="/app/positions" className="mt-6 inline-block text-[13px] text-accent hover:underline">
              Manage positions →
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}

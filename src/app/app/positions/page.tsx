"use client";

import Link from "next/link";
import { useState } from "react";
import { Layers, Wallet } from "lucide-react";
import { accruedFor, unlockAt, useDemo, useTick, type Position } from "@/components/app/store";
import { useOpenWallet } from "@/components/app/WalletContext";
import { TxDialog } from "@/components/app/TxDialog";
import { EmptyState, PageHeader } from "@/components/app/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PairIcon } from "@/components/ui/TokenIcon";
import { Progress } from "@/components/ui/Progress";
import { StatusPill } from "@/components/ui/Status";
import { fillRatio, marketStatus } from "@/lib/markets/demo";
import type { Market } from "@/lib/markets/types";
import { formatCompactUsd, formatDate, formatPct, formatRemaining, formatUsd } from "@/lib/format";
import { cn } from "@/lib/cn";

type Action = { kind: "claim" | "withdraw"; position: Position; market: Market; amount: number } | null;

export default function PositionsPage() {
  const { hydrated, wallet, positions, campaigns, markets, now, dayOffset, claim, withdraw } = useDemo();
  const openWallet = useOpenWallet();
  const [tab, setTab] = useState<"commitments" | "campaigns">("commitments");
  const [action, setAction] = useState<Action>(null);
  useTick(2000);

  if (!hydrated) return <ListSkeleton />;

  if (wallet !== "connected") {
    return (
      <div className="space-y-8">
        <PageHeader title="My positions" />
        <EmptyState
          icon={<Wallet className="h-4 w-4" />}
          title="Connect a wallet to see positions"
          body="Your commitments, unlock dates and accrued incentives appear here."
          action={<Button onClick={openWallet}>Connect Wallet</Button>}
        />
      </div>
    );
  }

  const t = now();
  const byId = (id: string) => markets.find((m) => m.id === id);
  const open = positions.filter((p) => !p.withdrawnAt);
  const closed = positions.filter((p) => p.withdrawnAt);
  const myCampaigns = campaigns.map((c) => markets.find((m) => m.id === c.id) ?? c);

  return (
    <div className="space-y-8">
      <PageHeader
        title="My positions"
        description="Commitments you hold and campaigns you created. Incentives accrue pro rata while a campaign is active."
      />

      <div role="tablist" className="flex gap-6 border-b border-line">
        {(
          [
            ["commitments", "Commitments", open.length],
            ["campaigns", "My campaigns", campaigns.length],
          ] as const
        ).map(([k, label, n]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn("relative -mb-px flex items-center gap-2 pb-3 text-[14px] transition-colors", tab === k ? "text-fg" : "text-muted hover:text-fg")}
          >
            {label}
            <span className={cn("num text-[11px]", tab === k ? "text-accent" : "text-faint")}>{n}</span>
            {tab === k && <span className="absolute inset-x-0 bottom-0 h-px bg-fg" />}
          </button>
        ))}
      </div>

      {tab === "commitments" &&
        (open.length === 0 && closed.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-4 w-4" />}
            title="No commitments yet"
            body="Browse active campaigns, review their terms, and commit liquidity to start accruing incentives."
            action={<ButtonLink href="/app">Browse markets</ButtonLink>}
          />
        ) : (
          <div className="space-y-10">
            {open.length > 0 && (
              <ul className="divide-y divide-line overflow-hidden rounded-[12px] border border-line">
                {open.map((p) => {
                  const m = byId(p.marketId);
                  if (!m) return null;
                  const status = marketStatus(m, dayOffset());
                  const acc = accruedFor(p, m, t);
                  const claimable = Math.max(0, acc - p.claimed);
                  const unlock = unlockAt(p);
                  const unlocked = t >= unlock || status === "completed";
                  const share = p.amount / Math.max(m.committed, p.amount);
                  return (
                    <li key={p.id} className="grid gap-5 p-5 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto] lg:items-center">
                      <Link href={`/app/market?id=${m.id}`} className="flex items-center gap-3">
                        <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={26} />
                        <div>
                          <p className="text-[14.5px] font-medium">
                            {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
                          </p>
                          <StatusPill status={status} className="text-[12px]" />
                        </div>
                      </Link>
                      <Metric label="Committed" value={formatUsd(p.amount)} sub={`${formatPct(share, 2)} of campaign`} />
                      <Metric label="Claimable" value={<span className="text-accent">{formatUsd(claimable, { cents: true })}</span>} sub={`${formatUsd(p.claimed, { cents: true })} claimed`} />
                      <Metric
                        label={unlocked ? "Unlocked" : "Unlocks"}
                        value={unlocked ? "Withdrawable" : formatDate(unlock)}
                        sub={unlocked ? `Since ${formatDate(Math.min(unlock, t))}` : `in ${formatRemaining(unlock - t)}`}
                      />
                      <div className="flex gap-2 lg:justify-end">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={claimable < 0.01}
                          title={claimable < 0.01 ? "Nothing to claim yet" : undefined}
                          onClick={() => setAction({ kind: "claim", position: p, market: m, amount: claimable })}
                        >
                          Claim
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={!unlocked}
                          title={!unlocked ? "Still within the minimum commitment period" : undefined}
                          onClick={() => setAction({ kind: "withdraw", position: p, market: m, amount: p.amount + claimable })}
                        >
                          Withdraw
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {open.length === 0 && (
              <p className="text-[13.5px] text-muted">
                No open commitments.{" "}
                <Link href="/app" className="text-accent hover:underline">
                  Browse markets
                </Link>
              </p>
            )}
            {closed.length > 0 && (
              <section>
                <h2 className="eyebrow">History</h2>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {closed.map((p) => {
                    const m = byId(p.marketId);
                    return (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13px]">
                        <span>
                          {m?.base.symbol ?? "Unknown"} <span className="text-muted">/ {m?.quote}</span>
                        </span>
                        <span className="num text-muted">{formatUsd(p.amount)} withdrawn</span>
                        <span className="num text-muted">{formatDate(p.withdrawnAt!)}</span>
                        <span className="num text-accent">+{formatUsd(p.claimed, { cents: true })}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
            <p className="text-[12px] text-faint">
              Tip: use the demo clock in the banner to move time forward and see accruals, unlocks and withdrawals.
            </p>
          </div>
        ))}

      {tab === "campaigns" &&
        (myCampaigns.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-4 w-4" />}
            title="No campaigns created"
            body="Create a campaign to source liquidity for your token. It will appear here with live participation."
            action={<ButtonLink href="/app/create">Create a campaign</ButtonLink>}
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-[12px] border border-line">
            {myCampaigns.map((m) => {
              const status = marketStatus(m, dayOffset());
              return (
                <li key={m.id}>
                  <Link href={`/app/market?id=${m.id}`} className="grid gap-4 p-5 transition-colors hover:bg-bg-2 sm:grid-cols-[1.3fr_1.5fr_1fr_auto] sm:items-center">
                    <span className="flex items-center gap-3">
                      <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={24} />
                      <span className="text-[14.5px] font-medium">
                        {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
                      </span>
                    </span>
                    <span>
                      <span className="num flex justify-between text-[12.5px]">
                        <span>{formatCompactUsd(m.committed)}</span>
                        <span className="text-muted">of {formatCompactUsd(m.target)}</span>
                      </span>
                      <Progress value={fillRatio(m)} className="mt-2" muted={status !== "active"} />
                    </span>
                    <span className="num text-[13px] text-muted">{formatUsd(m.rewardBudget)} budget</span>
                    <StatusPill status={status} />
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}

      <TxDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        title={action?.kind === "withdraw" ? "Withdraw position" : "Claim incentives"}
        rows={
          action
            ? [
                ["Market", `${action.market.base.symbol} / ${action.market.quote}`],
                ...(action.kind === "withdraw"
                  ? ([
                      ["Liquidity returned", formatUsd(action.position.amount)],
                      ["Unclaimed incentives", formatUsd(action.amount - action.position.amount, { cents: true })],
                    ] as [string, string][])
                  : ([["Incentives", formatUsd(action.amount, { cents: true })]] as [string, string][])),
                ["Paid in", action.market.rewardToken],
              ]
            : []
        }
        note={action?.kind === "withdraw" ? "Withdrawing ends your participation. Unclaimed incentives are paid out with your liquidity." : undefined}
        confirmLabel={action?.kind === "withdraw" ? "Withdraw" : "Claim"}
        onConfirm={() => {
          if (!action) return;
          if (action.kind === "claim") claim(action.position.id);
          else withdraw(action.position.id);
        }}
        successTitle={action?.kind === "withdraw" ? "Position withdrawn" : "Incentives claimed"}
        successBody={action ? `${formatUsd(action.amount, { cents: true })} added to your demo balance.` : null}
      />
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div>
      <p className="text-[12px] text-muted">{label}</p>
      <p className="num mt-1 text-[15px]">{value}</p>
      {sub && <p className="num mt-0.5 text-[11.5px] text-faint">{sub}</p>}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton h-28 w-full rounded-[12px]" />
      <div className="skeleton h-28 w-full rounded-[12px]" />
    </div>
  );
}

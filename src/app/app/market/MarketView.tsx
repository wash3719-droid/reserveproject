"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Clock, Lock } from "lucide-react";
import { accruedFor, unlockAt, useDemo, useTick } from "@/components/app/store";
import { useOpenWallet } from "@/components/app/WalletContext";
import { TxDialog } from "@/components/app/TxDialog";
import { EmptyState } from "@/components/app/PageHeader";
import { PairIcon } from "@/components/ui/TokenIcon";
import { Progress } from "@/components/ui/Progress";
import { DemoTag, StatusPill } from "@/components/ui/Status";
import { Button, ButtonLink } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { demoEpoch, fillRatio, indicativeRate, marketStatus, marketWindow } from "@/lib/markets/demo";
import type { Market, MarketStatus } from "@/lib/markets/types";
import { DAY, formatDate, formatPct, formatRemaining, formatUsd } from "@/lib/format";
import { cn } from "@/lib/cn";

export function MarketView() {
  const id = useSearchParams().get("id") ?? "";
  const { getMarket, markets, hydrated, dayOffset } = useDemo();
  const [loading, setLoading] = useState(true);
  useTick(30_000);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const market = useMemo(() => (hydrated ? getMarket(id) : undefined), [hydrated, getMarket, id, markets]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hydrated || loading) return <DetailSkeleton />;

  if (!market) {
    return (
      <EmptyState
        title="Market not found"
        body="This market doesn't exist in demo data, or it was created in another browser."
        action={<ButtonLink href="/app">Back to markets</ButtonLink>}
      />
    );
  }

  return <MarketDetail market={market} status={marketStatus(market, dayOffset())} />;
}

function MarketDetail({ market: m, status }: { market: Market; status: MarketStatus }) {
  const { now, positions } = useDemo();
  const t = now();
  const { start, end } = marketWindow(m, demoEpoch());
  const fill = fillRatio(m);
  const mine = positions.filter((p) => p.marketId === m.id);

  const schedule = [
    { label: "Opens", at: start, done: t >= start },
    { label: "Closes", at: end, done: t >= end },
  ];

  return (
    <div>
      <Link href="/app" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-3.5 w-3.5" /> Markets
      </Link>

      <div className="mt-6 flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={36} />
          <div>
            <h1 className="text-[28px] font-medium tracking-[-0.035em]">
              {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
            </h1>
            <p className="font-mono text-[11.5px] text-faint">
              {m.poolType} · {(m.feeTierBps / 100).toFixed(2)}% fee · {m.base.name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {m.createdLocally && <span className="rounded-[5px] border border-line px-1.5 py-[3px] font-mono text-[10.5px] uppercase text-muted">Created by you</span>}
          <DemoTag />
          <StatusPill status={status} />
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <p className="max-w-2xl text-[15px] leading-relaxed text-fg-2">{m.summary}</p>

          <section aria-labelledby="progress-h">
            <h2 id="progress-h" className="sr-only">
              Campaign progress
            </h2>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[12.5px] text-muted">Liquidity committed</p>
                <p className="num mt-2 text-[36px] leading-none tracking-[-0.03em]">
                  <AnimatedNumber value={m.committed} format={(n) => formatUsd(n)} />
                </p>
              </div>
              <p className="num text-[13px] text-muted">
                {formatPct(fill, 1)} of {formatUsd(m.target)}
              </p>
            </div>
            <Progress value={fill} muted={status !== "active"} className="mt-5 h-[4px]" />
          </section>

          <section aria-labelledby="terms-h">
            <h2 id="terms-h" className="eyebrow">
              Campaign terms
            </h2>
            <dl className="mt-4 grid border-t border-line sm:grid-cols-2">
              {(
                [
                  ["Target liquidity", formatUsd(m.target)],
                  ["Remaining capacity", formatUsd(Math.max(0, m.target - m.committed))],
                  ["Reward budget", `${formatUsd(m.rewardBudget)} · ${m.rewardToken}`],
                  ["Released per day", formatUsd(m.rewardBudget / m.durationDays, { cents: true })],
                  ["Campaign duration", `${m.durationDays} days`],
                  ["Minimum commitment period", `${m.lockDays} days`],
                  ["Minimum commitment", formatUsd(m.minCommitment)],
                  ["Providers", String(m.providers)],
                ] as const
              ).map(([k, v], i) => (
                <div key={k} className={cn("flex items-baseline justify-between gap-4 border-b border-line py-3.5", i % 2 === 0 ? "sm:pr-6" : "sm:border-l sm:pl-6")}>
                  <dt className="text-[13px] text-muted">{k}</dt>
                  <dd className="num text-right text-[13.5px]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="schedule-h">
            <h2 id="schedule-h" className="eyebrow">
              Schedule
            </h2>
            <div className="mt-4 rounded-[10px] border border-line p-5">
              <div className="relative">
                <div className="h-[3px] rounded-full bg-line" />
                <div
                  className="absolute inset-y-0 left-0 h-[3px] rounded-full bg-accent"
                  style={{ width: `${Math.max(0, Math.min(1, (t - start) / (end - start))) * 100}%` }}
                />
              </div>
              <div className="mt-4 flex justify-between gap-4">
                {schedule.map((s, i) => (
                  <div key={s.label} className={i === 1 ? "text-right" : ""}>
                    <p className="text-[12px] text-muted">{s.label}</p>
                    <p className="num mt-1 text-[13.5px]">{formatDate(s.at)}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-[13px] text-fg-2">
                <Clock className="h-3.5 w-3.5 text-muted" />
                {status === "upcoming" && <>Opens in {formatRemaining(start - t)}</>}
                {status === "active" && <>Closes in {formatRemaining(end - t)}</>}
                {status === "completed" && <>Campaign ended {formatDate(end)}. Rewards are settled pro rata.</>}
              </p>
            </div>
          </section>

          <section className="rounded-[10px] border border-line bg-bg-2/50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] text-muted">Indicative incentive rate</span>
              <span className="num text-[18px] text-accent">{formatPct(indicativeRate(m), 1)}</span>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-faint">
              Annualised reward budget divided by target liquidity, assuming the target is met. If less liquidity is committed, each provider&apos;s share is
              larger; if the pool earns fees, those are separate. Impermanent loss and token price changes can outweigh incentives. Not a forecast or a
              guarantee.
            </p>
          </section>

          {mine.length > 0 && (
            <section aria-labelledby="mine-h">
              <h2 id="mine-h" className="eyebrow">
                Your commitments in this market
              </h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {mine.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-[13.5px]">
                    <span className="num">{formatUsd(p.amount)}</span>
                    <span className="num text-muted">
                      {p.withdrawnAt ? "Withdrawn" : t >= unlockAt(p) ? "Unlocked" : `Locked until ${formatDate(unlockAt(p))}`}
                    </span>
                    <span className="num text-accent">+{formatUsd(accruedFor(p, m, t), { cents: true })}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink href="/app/positions" variant="secondary" size="sm" className="mt-4">
                Manage positions
              </ButtonLink>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <CommitPanel market={m} status={status} start={start} />
        </aside>
      </div>
    </div>
  );
}

function CommitPanel({ market: m, status, start }: { market: Market; status: MarketStatus; start: number }) {
  const { wallet, balance, commit, now } = useDemo();
  const openWallet = useOpenWallet();
  const [raw, setRaw] = useState("");
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState({ amount: 0, projected: 0 });

  const amount = Number(raw.replace(/,/g, "")) || 0;
  const capacity = Math.max(0, m.target - m.committed);
  const maxAmount = Math.min(balance, capacity);
  const share = amount > 0 ? amount / (m.committed + amount) : 0;
  const { end } = marketWindow(m, demoEpoch());
  const remainingFraction = Math.max(0, Math.min(1, (end - now()) / (m.durationDays * DAY)));
  const projected = share * m.rewardBudget * remainingFraction;

  const error = !amount
    ? null
    : amount < m.minCommitment
      ? `Minimum commitment is ${formatUsd(m.minCommitment)}.`
      : amount > balance
        ? "Amount exceeds your demo balance."
        : amount > capacity
          ? `Only ${formatUsd(capacity)} of capacity remains.`
          : null;

  const disabledReason =
    status === "upcoming"
      ? `Commitments open ${formatDate(start)}.`
      : status === "completed"
        ? "This campaign has ended and no longer accepts commitments."
        : capacity <= 0
          ? "This campaign has reached its target."
          : null;

  return (
    <div className="rounded-[12px] border border-line bg-bg-2">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-[14.5px] font-medium">Commit liquidity</h2>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-faint">USD value</span>
      </div>

      <div className="p-5">
        {disabledReason ? (
          <div className="flex items-start gap-3 rounded-[8px] border border-line bg-bg p-4 text-[13px] leading-relaxed text-muted">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {disabledReason}
          </div>
        ) : (
          <>
            <label htmlFor="amount" className="flex items-baseline justify-between text-[12.5px] text-muted">
              <span>Amount</span>
              {wallet === "connected" && (
                <span className="num text-[11.5px]">
                  Balance {formatUsd(balance)}
                </span>
              )}
            </label>
            <div
              className={cn(
                "mt-2 flex h-12 items-center rounded-[8px] border bg-bg px-3 transition-colors focus-within:border-[#3a403a]",
                touched && error ? "border-danger/60" : "border-line",
              )}
            >
              <span className="num text-[16px] text-faint">$</span>
              <input
                id="amount"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={raw}
                onChange={(e) => {
                  setRaw(e.target.value.replace(/[^\d.]/g, ""));
                  setTouched(true);
                }}
                aria-invalid={Boolean(touched && error)}
                aria-describedby="amount-msg"
                className="num h-full flex-1 bg-transparent px-1.5 text-[18px] text-fg outline-none placeholder:text-faint"
                disabled={wallet !== "connected"}
              />
              {wallet === "connected" && (
                <button
                  type="button"
                  onClick={() => {
                    setRaw(String(Math.floor(maxAmount)));
                    setTouched(true);
                  }}
                  className="rounded-[5px] border border-line px-2 py-1 font-mono text-[10.5px] uppercase text-muted hover:text-fg"
                >
                  Max
                </button>
              )}
            </div>
            <p id="amount-msg" className={cn("mt-2 min-h-[18px] text-[12px]", error && touched ? "text-danger" : "text-faint")}>
              {touched && error ? error : `Minimum ${formatUsd(m.minCommitment)} · ${formatUsd(capacity)} capacity left`}
            </p>

            <dl className="mt-4 divide-y divide-line border-y border-line text-[13px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Share of campaign</dt>
                <dd className="num">
                  <AnimatedNumber value={share} format={(n) => formatPct(n, 2)} />
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Projected incentives</dt>
                <dd className="num text-accent">
                  <AnimatedNumber value={projected} format={(n) => formatUsd(n, { cents: true })} />
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Withdrawable from</dt>
                <dd className="num">{formatDate(now() + m.lockDays * DAY)}</dd>
              </div>
            </dl>

            {wallet === "connected" ? (
              <Button className="mt-5 w-full" size="lg" disabled={!amount || Boolean(error)}
                onClick={() => {
                  setReview({ amount, projected });
                  setOpen(true);
                }}
              >
                Review commitment
              </Button>
            ) : (
              <Button className="mt-5 w-full" size="lg" onClick={openWallet} disabled={wallet === "connecting"}>
                Connect wallet to commit
              </Button>
            )}
            <p className="mt-3 text-[11.5px] leading-relaxed text-faint">
              Projection assumes your share of committed liquidity stays constant until the campaign closes. Excludes trading fees and impermanent loss.
            </p>
          </>
        )}
      </div>

      <TxDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Confirm commitment"
        rows={[
          ["Market", `${m.base.symbol} / ${m.quote}`],
          ["Amount", formatUsd(review.amount)],
          ["Minimum commitment period", `${m.lockDays} days`],
          ["Withdrawable from", formatDate(now() + m.lockDays * DAY)],
          ["Projected incentives", <span key="p" className="text-accent">{formatUsd(review.projected, { cents: true })}</span>],
        ]}
        note="Your liquidity stays in the campaign until the minimum commitment period ends. Incentives accrue pro rata while the campaign is active."
        confirmLabel="Commit"
        onConfirm={() => {
          commit(m.id, review.amount);
          setRaw("");
          setTouched(false);
        }}
        successTitle="Commitment recorded"
        successBody={`${formatUsd(review.amount)} committed to ${m.base.symbol} / ${m.quote} in your demo portfolio.`}
        successActions={
          <>
            <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>
              Stay here
            </Button>
            <ButtonLink href="/app/positions" className="flex-1">
              View positions
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading market">
      <div className="skeleton h-3 w-20" />
      <div className="mt-8 flex items-center gap-4 border-b border-line pb-8">
        <div className="skeleton h-9 w-14 rounded-full" />
        <div className="skeleton h-6 w-48" />
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-10 w-56" />
          <div className="skeleton h-1 w-full" />
          <div className="skeleton h-48 w-full" />
        </div>
        <div className="skeleton h-80 w-full rounded-[12px]" />
      </div>
    </div>
  );
}

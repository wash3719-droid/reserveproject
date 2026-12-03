"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/components/app/store";
import { useOpenWallet } from "@/components/app/WalletContext";
import { TxDialog } from "@/components/app/TxDialog";
import { PageHeader } from "@/components/app/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/Status";
import { PairIcon } from "@/components/ui/TokenIcon";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { DAY, formatDate, formatPct, formatUsd } from "@/lib/format";
import { demoEpoch, indicativeRate } from "@/lib/markets/demo";
import { cn } from "@/lib/cn";

const POOL_TYPES = ["Concentrated liquidity", "Constant product", "Dynamic liquidity"];
const FEE_TIERS = [5, 25, 30, 100];
const DURATIONS = [14, 30, 60, 90];
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

interface Form {
  mint: string;
  symbol: string;
  name: string;
  quote: "SOL" | "USDC";
  poolType: string;
  feeTierBps: number;
  target: string;
  budget: string;
  rewardToken: "project" | "USDC";
  startDate: string;
  durationDays: number;
  lockDays: string;
  minCommitment: string;
}

const toNum = (s: string) => Number(s.replace(/,/g, "")) || 0;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export default function CreatePage() {
  const { wallet, balance, createCampaign, now, hydrated } = useDemo();
  const openWallet = useOpenWallet();
  const today = hydrated ? isoDay(now()) : "";

  const [f, setF] = useState<Form>({
    mint: "",
    symbol: "",
    name: "",
    quote: "USDC",
    poolType: POOL_TYPES[0],
    feeTierBps: 25,
    target: "250000",
    budget: "18000",
    rewardToken: "USDC",
    startDate: "",
    durationDays: 60,
    lockDays: "14",
    minCommitment: "250",
  });
  const [submitted, setSubmitted] = useState(false);
  const [open, setOpen] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v }));

  const startMs = f.startDate ? Date.parse(`${f.startDate}T00:00:00Z`) : hydrated ? demoEpoch(now()) : 0;
  const endMs = startMs + f.durationDays * DAY;
  const target = toNum(f.target);
  const budget = toNum(f.budget);
  const lock = toNum(f.lockDays);
  const minC = toNum(f.minCommitment);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!BASE58.test(f.mint.trim())) e.mint = "Enter a valid SPL mint address (base58, 32–44 characters).";
    if (!/^[A-Z0-9]{2,8}$/.test(f.symbol)) e.symbol = "2–8 letters or numbers.";
    if (f.name.trim().length < 2) e.name = "Enter the token name.";
    if (target < 10_000) e.target = "Target must be at least $10,000.";
    if (target > 50_000_000) e.target = "Target can't exceed $50,000,000 in demo mode.";
    if (budget < 500) e.budget = "Reward budget must be at least $500.";
    else if (budget > balance) e.budget = `Exceeds your demo balance of ${formatUsd(balance)}.`;
    if (f.startDate && f.startDate < today) e.startDate = "Start date can't be in the past.";
    if (lock < 1) e.lockDays = "At least 1 day.";
    else if (lock > f.durationDays) e.lockDays = "Can't exceed the campaign duration.";
    if (minC < 10) e.minCommitment = "At least $10.";
    else if (minC > target) e.minCommitment = "Can't exceed the target.";
    return e;
  }, [f, target, budget, lock, minC, balance, today]);

  const valid = Object.keys(errors).length === 0;
  const err = (k: keyof Form) => (submitted ? errors[k] : undefined);
  const rewardSymbol = f.rewardToken === "USDC" ? "USDC" : f.symbol || "TOKEN";
  const rate = indicativeRate({ rewardBudget: budget, target: target || 1, durationDays: f.durationDays });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (wallet !== "connected") return openWallet();
    if (!valid) {
      const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
      return;
    }
    setOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Create a campaign"
        description="Define the liquidity you need, fund a reward budget and set commitment terms. Providers see these terms before they commit."
        actions={<DemoTag>Demo mode</DemoTag>}
      />

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <Fieldset n="01" title="Token and pool">
            <Field label="Token mint address" error={err("mint")} hint="SPL mint of your token. Not verified on-chain in demo mode." className="sm:col-span-2">
              <input
                value={f.mint}
                onChange={(e) => set("mint", e.target.value.trim())}
                placeholder="Base58 address"
                spellCheck={false}
                autoComplete="off"
                aria-invalid={Boolean(err("mint"))}
                className={input(err("mint"), "font-mono text-[13px]")}
              />
            </Field>
            <Field label="Symbol" error={err("symbol")}>
              <input
                value={f.symbol}
                onChange={(e) => set("symbol", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
                placeholder="e.g. KITE"
                aria-invalid={Boolean(err("symbol"))}
                className={input(err("symbol"), "font-mono")}
              />
            </Field>
            <Field label="Token name" error={err("name")}>
              <input value={f.name} onChange={(e) => set("name", e.target.value.slice(0, 32))} placeholder="e.g. Kite" aria-invalid={Boolean(err("name"))} className={input(err("name"))} />
            </Field>
            <Field group label="Quote asset">
              <Segmented options={["USDC", "SOL"] as const} value={f.quote} onChange={(v) => set("quote", v)} />
            </Field>
            <Field label="Fee tier">
              <select value={f.feeTierBps} onChange={(e) => set("feeTierBps", Number(e.target.value))} className={input(undefined, "num")}>
                {FEE_TIERS.map((t) => (
                  <option key={t} value={t}>
                    {(t / 100).toFixed(2)}%
                  </option>
                ))}
              </select>
            </Field>
            <Field group label="Eligible pool type" className="sm:col-span-2">
              <Segmented options={POOL_TYPES} value={f.poolType} onChange={(v) => set("poolType", v)} />
            </Field>
          </Fieldset>

          <Fieldset n="02" title="Liquidity and rewards">
            <Field label="Target liquidity" error={err("target")} hint="USD value of liquidity you want committed.">
              <Money value={f.target} onChange={(v) => set("target", v)} invalid={Boolean(err("target"))} />
            </Field>
            <Field label="Reward budget" error={err("budget")} hint="Funded up front and released across the campaign.">
              <Money value={f.budget} onChange={(v) => set("budget", v)} invalid={Boolean(err("budget"))} />
            </Field>
            <Field group label="Reward paid in" className="sm:col-span-2">
              <Segmented
                options={["USDC", "project"] as const}
                labels={{ USDC: "USDC", project: f.symbol ? `${f.symbol} (project token)` : "Project token" }}
                value={f.rewardToken}
                onChange={(v) => set("rewardToken", v)}
              />
            </Field>
          </Fieldset>

          <Fieldset n="03" title="Schedule and terms">
            <Field label="Start date" error={err("startDate")} hint="Leave empty to start today.">
              <input
                type="date"
                value={f.startDate}
                min={today}
                onChange={(e) => set("startDate", e.target.value)}
                aria-invalid={Boolean(err("startDate"))}
                className={input(err("startDate"), "num")}
              />
            </Field>
            <Field group label="Duration">
              <Segmented options={DURATIONS} labels={Object.fromEntries(DURATIONS.map((d) => [d, `${d}d`]))} value={f.durationDays} onChange={(v) => set("durationDays", v)} />
            </Field>
            <Field label="Minimum commitment period" error={err("lockDays")} hint="Days before providers can withdraw.">
              <div className="relative">
                <input
                  inputMode="numeric"
                  value={f.lockDays}
                  onChange={(e) => set("lockDays", e.target.value.replace(/\D/g, "").slice(0, 3))}
                  aria-invalid={Boolean(err("lockDays"))}
                  className={input(err("lockDays"), "num pr-14")}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] text-faint">days</span>
              </div>
            </Field>
            <Field label="Minimum commitment" error={err("minCommitment")}>
              <Money value={f.minCommitment} onChange={(v) => set("minCommitment", v)} invalid={Boolean(err("minCommitment"))} />
            </Field>
          </Fieldset>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[12px] border border-line bg-bg-2">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <PairIcon base={f.symbol || "?"} quote={f.quote} size={22} />
              <span className="text-[14.5px] font-medium">
                {f.symbol || "TOKEN"} <span className="text-muted">/ {f.quote}</span>
              </span>
            </div>
            <div className="p-5">
              <p className="text-[12px] text-muted">Indicative incentive rate</p>
              <p className="num mt-1 text-[30px] leading-none tracking-[-0.03em] text-accent">
                <AnimatedNumber value={Number.isFinite(rate) ? rate : 0} format={(n) => formatPct(n, 1)} />
              </p>
              <p className="mt-2 text-[11.5px] text-faint">If the target is fully met. Shown to providers as indicative only.</p>

              <dl className="mt-5 divide-y divide-line border-y border-line text-[13px]">
                <Row k="Starts" v={hydrated ? formatDate(startMs) : "—"} />
                <Row k="Expires" v={hydrated ? formatDate(endMs) : "—"} />
                <Row k="Released per day" v={formatUsd(budget / f.durationDays, { cents: true })} />
                <Row k="Per $1,000 committed" v={formatUsd(target ? (budget / target) * 1000 : 0, { cents: true })} />
                <Row k="Rewards paid in" v={rewardSymbol} />
                <Row k="Protocol fee" v={<span className="text-muted">To be determined</span>} />
              </dl>

              <div className="mt-5 rounded-[8px] border border-line bg-bg p-4">
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted">Funding required now</span>
                  <span className="num">{formatUsd(budget)}</span>
                </div>
                {wallet === "connected" && (
                  <div className="mt-2 flex justify-between text-[12px]">
                    <span className="text-faint">Demo balance after</span>
                    <span className={cn("num", balance - budget < 0 ? "text-danger" : "text-faint")}>{formatUsd(balance - budget)}</span>
                  </div>
                )}
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full" disabled={wallet === "connecting"}>
                {wallet === "connected" ? "Review and fund" : "Connect wallet to continue"}
              </Button>
              {submitted && !valid && (
                <p role="alert" className="mt-3 text-[12px] text-danger">
                  Fix {Object.keys(errors).length} field{Object.keys(errors).length > 1 ? "s" : ""} before continuing.
                </p>
              )}
            </div>
          </div>
        </aside>
      </form>

      <TxDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create and fund campaign"
        rows={[
          ["Pair", `${f.symbol} / ${f.quote}`],
          ["Target liquidity", formatUsd(target)],
          ["Reward budget", `${formatUsd(budget)} · ${rewardSymbol}`],
          ["Schedule", hydrated ? `${formatDate(startMs)} → ${formatDate(endMs)}` : "—"],
          ["Minimum commitment period", `${lock} days`],
        ]}
        note="The reward budget is moved into the campaign's escrow when the campaign is created. It can't be withdrawn while the campaign is active."
        confirmLabel="Create campaign"
        onConfirm={() => {
          const startOffsetDays = Math.round((startMs - demoEpoch()) / DAY);
          const m = createCampaign({
            symbol: f.symbol,
            name: f.name.trim(),
            mint: f.mint.trim(),
            quote: f.quote,
            poolType: f.poolType,
            feeTierBps: f.feeTierBps,
            target,
            rewardBudget: budget,
            rewardToken: rewardSymbol,
            startOffsetDays,
            durationDays: f.durationDays,
            lockDays: lock,
            minCommitment: minC,
          });
          setCreatedId(m.id);
        }}
        successTitle="Campaign created"
        successBody={`${f.symbol} / ${f.quote} is now listed in your demo marketplace with a ${formatUsd(budget)} reward budget.`}
        successActions={
          <>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setOpen(false);
                setSubmitted(false);
                setF((s) => ({ ...s, mint: "", symbol: "", name: "" }));
              }}
            >
              Create another
            </Button>
            <ButtonLink href={createdId ? `/app/market?id=${createdId}` : "/app"} className="flex-1">
              View campaign
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}

function input(error?: string, extra?: string) {
  return cn(
    "h-11 w-full rounded-[8px] border bg-bg px-3 text-[14px] text-fg outline-none transition-colors placeholder:text-faint focus:border-[#3a403a]",
    error ? "border-danger/60" : "border-line",
    extra,
  );
}

function Fieldset({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6">
      <legend className="sr-only">{title}</legend>
      <div className="grid gap-6 md:grid-cols-[10rem_1fr]">
        <p aria-hidden="true" className="flex gap-3 text-[14px]">
          <span className="num pt-[2px] text-[11.5px] text-accent">{n}</span>
          {title}
        </p>
        <div className="grid gap-5 sm:grid-cols-2">{children}</div>
      </div>
    </fieldset>
  );
}

function Field({
  label,
  error,
  hint,
  className,
  group,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  group?: boolean;
  children: React.ReactNode;
}) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className={cn("block min-w-0", className)}>
      <span className="mb-2 block text-[12.5px] text-muted">{label}</span>
      {children}
      {(error || hint) && <span className={cn("mt-1.5 block text-[11.5px]", error ? "text-danger" : "text-faint")}>{error ?? hint}</span>}
    </Tag>
  );
}

function Money({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const display = value ? Number(value).toLocaleString("en-US") : "";
  return (
    <div className="relative">
      <span className="num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-faint">$</span>
      <input
        inputMode="numeric"
        value={display}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 9))}
        aria-invalid={invalid}
        className={input(invalid ? "x" : undefined, "num pl-7")}
      />
    </div>
  );
}

function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  labels,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  labels?: Partial<Record<string, string>>;
}) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-1 rounded-[8px] border border-line p-[3px]">
      {options.map((o) => (
        <button
          key={String(o)}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn(
            "h-9 min-w-0 flex-1 truncate whitespace-nowrap rounded-[6px] px-3 text-[13px] transition-colors",
            value === o ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
          )}
        >
          {labels?.[String(o)] ?? String(o)}
        </button>
      ))}
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="num text-right">{v}</dd>
    </div>
  );
}

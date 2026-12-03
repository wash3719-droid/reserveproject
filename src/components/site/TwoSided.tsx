"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { PairIcon } from "@/components/ui/TokenIcon";
import { Progress } from "@/components/ui/Progress";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatPct, formatUsd } from "@/lib/format";
import { cn } from "@/lib/cn";

function Points({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-10 border-t border-line">
      {items.map(([t, d]) => (
        <div key={t} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
          <dt className="text-[14px] text-fg">{t}</dt>
          <dd className="text-[14px] leading-relaxed text-muted">{d}</dd>
        </div>
      ))}
    </dl>
  );
}

function PreviewFrame({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[12px] border border-line bg-bg", className)}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="text-[13px] text-fg">{title}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-faint">Interface preview · demo</span>
      </div>
      {children}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (n: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[12.5px] text-muted">{label}</span>
        <span className="num text-[14px]">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-4 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-fg [&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-thumb]:-mt-[5.5px] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-fg"
        style={{ background: `linear-gradient(to right, #7ee5b0 ${pct}%, #252925 ${pct}%) center / 100% 3px no-repeat` }}
      />
    </label>
  );
}

const durations = [30, 60, 90];

function CampaignPreview() {
  const [target, setTarget] = useState(250_000);
  const [budget, setBudget] = useState(18_000);
  const [days, setDays] = useState(60);
  const rate = (budget / target) * (365 / days);
  const daily = budget / days;
  // Illustrative participation curve for the preview chart.
  const bars = [8, 14, 19, 27, 33, 41, 46, 52, 58, 61, 66, 70, 72, 74];

  return (
    <PreviewFrame title="New campaign">
      <div className="grid gap-px bg-line sm:grid-cols-[1.15fr_1fr]">
        <div className="space-y-6 bg-bg p-5 sm:p-6">
          <div className="flex items-center gap-3 rounded-[8px] border border-line px-3 py-2.5">
            <PairIcon base="KITE" quote="USDC" hue={160} size={20} />
            <span className="text-[13.5px]">
              KITE <span className="text-muted">/ USDC</span>
            </span>
            <span className="ml-auto font-mono text-[11px] text-faint">0.25% CLMM</span>
          </div>
          <Slider label="Target liquidity" value={target} min={50_000} max={1_000_000} step={10_000} onChange={setTarget} format={(n) => formatUsd(n)} />
          <Slider label="Reward budget" value={budget} min={1_000} max={100_000} step={500} onChange={setBudget} format={(n) => formatUsd(n)} />
          <div>
            <span className="text-[12.5px] text-muted">Duration</span>
            <div className="mt-2 grid grid-cols-3 rounded-[7px] border border-line p-[3px]">
              {durations.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={days === d}
                  onClick={() => setDays(d)}
                  className={cn("num h-7 rounded-[5px] text-[12.5px] transition-colors", days === d ? "bg-surface-2 text-fg" : "text-muted hover:text-fg")}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col bg-bg-2 p-5 sm:p-6">
          <dl className="space-y-4">
            <div>
              <dt className="text-[12px] text-muted">Indicative incentive rate</dt>
              <dd className="num mt-1 text-[28px] leading-none tracking-[-0.03em] text-accent">
                <AnimatedNumber value={rate} format={(n) => formatPct(n, 1)} />
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[12.5px]">
              <dt className="text-muted">Released per day</dt>
              <dd className="num">
                <AnimatedNumber value={daily} format={(n) => formatUsd(n)} />
              </dd>
            </div>
            <div className="flex justify-between text-[12.5px]">
              <dt className="text-muted">Per $1,000 committed</dt>
              <dd className="num">
                <AnimatedNumber value={(budget / target) * 1000} format={(n) => formatUsd(n, { cents: true })} />
              </dd>
            </div>
          </dl>
          <div className="mt-auto pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-faint">Participation</p>
            <div className="mt-3 flex h-16 items-end gap-[3px]" aria-hidden="true">
              {bars.map((b, i) => (
                <span key={i} className={cn("flex-1 rounded-[1px]", i === bars.length - 1 ? "bg-accent" : "bg-[#2c312c]")} style={{ height: `${b}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

function CommitPreview() {
  const [amount, setAmount] = useState(5_000);
  const committed = 186_400;
  const budgetRemaining = 11_700; // illustrative remaining reward budget
  const share = amount / (committed + amount);
  const projected = share * budgetRemaining;

  return (
    <PreviewFrame title="Commit liquidity">
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PairIcon base="KITE" quote="USDC" hue={160} size={22} />
            <span className="text-[14px]">
              KITE <span className="text-muted">/ USDC</span>
            </span>
          </div>
          <span className="num text-[12px] text-muted">39d remaining</span>
        </div>
        <div className="mt-5 flex items-baseline justify-between text-[12px] text-muted">
          <span>Campaign progress</span>
          <span className="num">74.6%</span>
        </div>
        <Progress value={0.746} className="mt-2" />

        <div className="mt-6 rounded-[8px] border border-line bg-bg-2 p-4">
          <Slider label="Commitment" value={amount} min={500} max={50_000} step={500} onChange={setAmount} format={(n) => formatUsd(n)} />
        </div>

        <dl className="mt-5 divide-y divide-line border-y border-line text-[13px]">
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
            <dt className="text-muted">Minimum commitment period</dt>
            <dd className="num">14 days</dd>
          </div>
        </dl>
        <p className="mt-4 text-[11.5px] leading-relaxed text-faint">
          Projection assumes your share stays constant. Actual incentives depend on total participation and campaign terms. Trading fees and impermanent loss
          are not included.
        </p>
      </div>
    </PreviewFrame>
  );
}

export function TwoSided() {
  return (
    <>
      <section aria-labelledby="projects-title" className="border-b border-line">
        <Container className="grid items-center gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">For projects</p>
            <h2 id="projects-title" className="h-section mt-5 max-w-[16ch] text-[clamp(2rem,3.8vw,3.1rem)]">
              Access liquidity without sourcing it alone.
            </h2>
            <p className="mt-6 max-w-[30rem] text-[15.5px] leading-[1.65] text-muted">
              Open a campaign for the pools that matter to your token. Set the terms once, fund the reward budget, and let independent providers come to you.
            </p>
            <Points
              items={[
                ["Create campaigns", "Choose eligible pools and the liquidity you need."],
                ["Define incentives", "Fund a reward budget in your token or a stable asset."],
                ["Set commitment periods", "Require capital to stay for a minimum duration."],
                ["Monitor participation", "Track commitments against your target in real time."],
              ]}
            />
            <ButtonLink href="/app/create" className="mt-10">
              Create a Campaign <Arrow />
            </ButtonLink>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <CampaignPreview />
          </Reveal>
        </Container>
      </section>

      <section aria-labelledby="providers-title" className="border-b border-line bg-bg-2">
        <Container className="grid items-center gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-10">
          <Reveal delay={0.1} className="order-2 lg:order-1 lg:col-span-6">
            <CommitPreview />
          </Reveal>
          <Reveal className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
            <p className="eyebrow">For liquidity providers</p>
            <h2 id="providers-title" className="h-section mt-5 max-w-[14ch] text-[clamp(2rem,3.8vw,3.1rem)]">
              Put your capital to work.
            </h2>
            <p className="mt-6 max-w-[30rem] text-[15.5px] leading-[1.65] text-muted">
              Browse campaigns with published targets, budgets and durations. Commit where the terms make sense to you, and follow your rewards as they accrue.
            </p>
            <Points
              items={[
                ["Discover", "Every campaign lists its pools, budget and schedule."],
                ["Evaluate terms", "See commitment periods and withdrawal conditions up front."],
                ["Commit", "Allocate eligible capital or supported LP positions."],
                ["Monitor", "Follow positions, accruals and unlock dates in one place."],
              ]}
            />
            <ButtonLink href="/app" className="mt-10">
              Explore Opportunities <Arrow />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

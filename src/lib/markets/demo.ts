/**
 * DEMONSTRATION DATA.
 *
 * Every market below is fictional. Token names, amounts, provider counts and
 * schedules exist only to show how the interface behaves. None of it reflects
 * real campaigns, real tokens, or on-chain state.
 */
import type { Market, MarketSource, MarketStatus } from "./types";
import { DAY } from "../format";

export const DEMO_MARKETS: Market[] = [
  {
    id: "kite-usdc",
    base: { symbol: "KITE", name: "Kite (demo)", hue: 160 },
    quote: "USDC",
    poolType: "Concentrated liquidity",
    feeTierBps: 25,
    committed: 186_400,
    target: 250_000,
    rewardBudget: 18_000,
    rewardToken: "USDC",
    durationDays: 60,
    lockDays: 14,
    minCommitment: 500,
    providers: 47,
    startOffsetDays: -21,
    summary: "Deepen the primary KITE/USDC pool ahead of a planned listing window.",
    demo: true,
  },
  {
    id: "aura-sol",
    base: { symbol: "AURA", name: "Aura (demo)", hue: 38 },
    quote: "SOL",
    poolType: "Concentrated liquidity",
    feeTierBps: 30,
    committed: 412_900,
    target: 500_000,
    rewardBudget: 42_000,
    rewardToken: "AURA",
    durationDays: 90,
    lockDays: 30,
    minCommitment: 1_000,
    providers: 112,
    startOffsetDays: -40,
    summary: "Long-dated campaign to stabilise AURA/SOL depth within ±2% of mid.",
    demo: true,
  },
  {
    id: "merid-usdc",
    base: { symbol: "MERID", name: "Meridian (demo)", hue: 210 },
    quote: "USDC",
    poolType: "Constant product",
    feeTierBps: 30,
    committed: 74_250,
    target: 150_000,
    rewardBudget: 9_500,
    rewardToken: "USDC",
    durationDays: 30,
    lockDays: 7,
    minCommitment: 250,
    providers: 23,
    startOffsetDays: -6,
    summary: "Bootstrap a stable USDC route for a newly launched governance token.",
    demo: true,
  },
  {
    id: "luma-usdc",
    base: { symbol: "LUMA", name: "Luma (demo)", hue: 280 },
    quote: "USDC",
    poolType: "Concentrated liquidity",
    feeTierBps: 5,
    committed: 298_000,
    target: 300_000,
    rewardBudget: 24_000,
    rewardToken: "LUMA",
    durationDays: 60,
    lockDays: 14,
    minCommitment: 1_000,
    providers: 86,
    startOffsetDays: -50,
    summary: "Tight-range stable liquidity for LUMA's settlement pair.",
    demo: true,
  },
  {
    id: "nova-usdc",
    base: { symbol: "NOVA", name: "Nova (demo)", hue: 12 },
    quote: "USDC",
    poolType: "Dynamic liquidity",
    feeTierBps: 100,
    committed: 31_200,
    target: 80_000,
    rewardBudget: 5_200,
    rewardToken: "USDC",
    durationDays: 30,
    lockDays: 7,
    minCommitment: 100,
    providers: 14,
    startOffsetDays: -3,
    summary: "Early-stage depth for a recently launched token with dynamic fees.",
    demo: true,
  },
  {
    id: "fern-sol",
    base: { symbol: "FERN", name: "Fern (demo)", hue: 120 },
    quote: "SOL",
    poolType: "Concentrated liquidity",
    feeTierBps: 30,
    committed: 0,
    target: 120_000,
    rewardBudget: 8_000,
    rewardToken: "FERN",
    durationDays: 45,
    lockDays: 14,
    minCommitment: 250,
    providers: 0,
    startOffsetDays: 5,
    summary: "Scheduled campaign. Commitments open when the campaign window starts.",
    demo: true,
  },
  {
    id: "tide-usdc",
    base: { symbol: "TIDE", name: "Tide (demo)", hue: 190 },
    quote: "USDC",
    poolType: "Concentrated liquidity",
    feeTierBps: 25,
    committed: 0,
    target: 400_000,
    rewardBudget: 30_000,
    rewardToken: "USDC",
    durationDays: 90,
    lockDays: 30,
    minCommitment: 1_000,
    providers: 0,
    startOffsetDays: 12,
    summary: "Quarter-long depth programme for TIDE's main trading pair.",
    demo: true,
  },
  {
    id: "orbit-sol",
    base: { symbol: "ORBIT", name: "Orbit (demo)", hue: 250 },
    quote: "SOL",
    poolType: "Constant product",
    feeTierBps: 30,
    committed: 200_000,
    target: 200_000,
    rewardBudget: 15_000,
    rewardToken: "ORBIT",
    durationDays: 30,
    lockDays: 7,
    minCommitment: 500,
    providers: 64,
    startOffsetDays: -45,
    summary: "Completed. Target reached and rewards settled to participants.",
    demo: true,
  },
  {
    id: "cindr-sol",
    base: { symbol: "CINDR", name: "Cinder (demo)", hue: 25 },
    quote: "SOL",
    poolType: "Dynamic liquidity",
    feeTierBps: 50,
    committed: 88_600,
    target: 100_000,
    rewardBudget: 6_000,
    rewardToken: "USDC",
    durationDays: 30,
    lockDays: 7,
    minCommitment: 250,
    providers: 31,
    startOffsetDays: -38,
    summary: "Completed below target. Rewards distributed pro rata to committed liquidity.",
    demo: true,
  },
  {
    id: "halo-sol",
    base: { symbol: "HALO", name: "Halo (demo)", hue: 330 },
    quote: "SOL",
    poolType: "Concentrated liquidity",
    feeTierBps: 30,
    committed: 0,
    target: 60_000,
    rewardBudget: 4_500,
    rewardToken: "HALO",
    durationDays: 30,
    lockDays: 7,
    minCommitment: 100,
    providers: 0,
    startOffsetDays: 2,
    summary: "Small pilot campaign for a community-launched token.",
    demo: true,
  },
];

/** Start of the viewer's current UTC day. Demo schedules are relative to it. */
export function demoEpoch(now = Date.now()) {
  return Math.floor(now / DAY) * DAY;
}

export function marketWindow(m: Market, epoch: number) {
  const start = epoch + m.startOffsetDays * DAY;
  const end = start + m.durationDays * DAY;
  return { start, end };
}

/**
 * Status relative to a day offset from the demo epoch. Day 0 is used for
 * server rendering so static output and the first client render agree.
 */
export function marketStatus(m: Market, dayOffset = 0): MarketStatus {
  if (dayOffset < m.startOffsetDays) return "upcoming";
  if (dayOffset >= m.startOffsetDays + m.durationDays) return "completed";
  return "active";
}

/** Indicative annualised incentive rate if the target is fully met. Not a guarantee. */
export function indicativeRate(m: Pick<Market, "rewardBudget" | "target" | "durationDays">) {
  if (!m.target || !m.durationDays) return 0;
  return (m.rewardBudget / m.target) * (365 / m.durationDays);
}

export function fillRatio(m: Pick<Market, "committed" | "target">) {
  return m.target ? Math.min(1, m.committed / m.target) : 0;
}

const LATENCY_MS = 450;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const demoSource: MarketSource = {
  kind: "demo",
  async listMarkets() {
    await wait(LATENCY_MS);
    return DEMO_MARKETS;
  },
  async getMarket(id) {
    await wait(LATENCY_MS);
    return DEMO_MARKETS.find((m) => m.id === id);
  },
};

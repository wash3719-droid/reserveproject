"use client";

/**
 * Demonstration-mode state for the Reserve app.
 *
 * Everything here lives in the browser (localStorage). Nothing is signed,
 * submitted, or read from Solana. When audited programs exist, a live
 * implementation should replace these actions with real transaction builders.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Market } from "@/lib/markets/types";
import { DEMO_MARKETS, demoEpoch, marketStatus, marketWindow } from "@/lib/markets/demo";
import { DAY } from "@/lib/format";

export const DEMO_WALLET_ADDRESS = "DEMO-WALLET-NOT-ON-CHAIN";
const START_BALANCE = 50_000;
const STORAGE_KEY = "reserve-demo-v1";

export interface Position {
  id: string;
  marketId: string;
  amount: number;
  createdAt: number;
  lockDays: number;
  claimed: number;
  withdrawnAt?: number;
}

export type WalletStatus = "disconnected" | "connecting" | "connected";

interface Persisted {
  connected: boolean;
  balance: number;
  positions: Position[];
  campaigns: Market[];
  clockOffsetDays: number;
}

const initial: Persisted = { connected: false, balance: START_BALANCE, positions: [], campaigns: [], clockOffsetDays: 0 };

export interface CampaignInput {
  symbol: string;
  name: string;
  mint: string;
  quote: "SOL" | "USDC";
  poolType: string;
  feeTierBps: number;
  target: number;
  rewardBudget: number;
  rewardToken: string;
  startOffsetDays: number;
  durationDays: number;
  lockDays: number;
  minCommitment: number;
}

interface DemoState extends Persisted {
  hydrated: boolean;
  wallet: WalletStatus;
  now: () => number;
  /** Fractional days since the demo epoch, including the demo clock offset. */
  dayOffset: () => number;
  markets: Market[];
  getMarket: (id: string) => Market | undefined;
  connect: () => Promise<void>;
  disconnect: () => void;
  commit: (marketId: string, amount: number) => Position;
  withdraw: (positionId: string) => void;
  claim: (positionId: string) => number;
  createCampaign: (input: CampaignInput) => Market;
  advanceClock: (days: number) => void;
  resetDemo: () => void;
}

const Ctx = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...initial, ...(JSON.parse(raw) as Partial<Persisted>) });
    } catch {
      /* storage unavailable: run in memory */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, hydrated]);

  const now = useCallback(() => Date.now() + stateRef.current.clockOffsetDays * DAY, []);
  const dayOffset = useCallback(() => (now() - demoEpoch()) / DAY, [now]);

  const markets = useMemo(() => {
    const all = [...state.campaigns, ...DEMO_MARKETS];
    return all.map((m) => {
      const mine = state.positions.filter((p) => p.marketId === m.id && !p.withdrawnAt);
      if (!mine.length) return m;
      const extra = mine.reduce((s, p) => s + p.amount, 0);
      return { ...m, committed: m.committed + extra, providers: m.providers + 1 };
    });
  }, [state.campaigns, state.positions]);

  const marketsRef = useRef(markets);
  marketsRef.current = markets;

  const getMarket = useCallback((id: string) => marketsRef.current.find((m) => m.id === id), []);

  const connect = useCallback(async () => {
    setConnecting(true);
    await new Promise((r) => setTimeout(r, 900));
    setState((s) => ({ ...s, connected: true }));
    setConnecting(false);
  }, []);

  const disconnect = useCallback(() => setState((s) => ({ ...s, connected: false })), []);

  const commit = useCallback(
    (marketId: string, amount: number) => {
      const m = marketsRef.current.find((x) => x.id === marketId);
      const s = stateRef.current;
      if (!m) throw new Error("Market not found.");
      if (!s.connected) throw new Error("Connect a wallet first.");
      if (marketStatus(m, dayOffset()) !== "active") throw new Error("This campaign is not accepting commitments.");
      if (amount < m.minCommitment) throw new Error(`Minimum commitment is $${m.minCommitment.toLocaleString()}.`);
      if (amount > s.balance) throw new Error("Amount exceeds your demo balance.");
      if (amount > Math.max(0, m.target - m.committed)) throw new Error("Amount exceeds remaining campaign capacity.");
      const p: Position = { id: `pos-${Date.now().toString(36)}`, marketId, amount, createdAt: now(), lockDays: m.lockDays, claimed: 0 };
      setState((st) => ({ ...st, balance: st.balance - amount, positions: [p, ...st.positions] }));
      return p;
    },
    [now, dayOffset],
  );

  const accrued = useCallback(
    (p: Position) => {
      const m = marketsRef.current.find((x) => x.id === p.marketId);
      if (!m) return 0;
      return accruedFor(p, m, now());
    },
    [now],
  );

  const claim = useCallback(
    (positionId: string) => {
      const p = stateRef.current.positions.find((x) => x.id === positionId);
      if (!p) throw new Error("Position not found.");
      const amount = Math.max(0, accrued(p) - p.claimed);
      if (amount < 0.01) throw new Error("Nothing to claim yet.");
      setState((st) => ({
        ...st,
        balance: st.balance + amount,
        positions: st.positions.map((x) => (x.id === positionId ? { ...x, claimed: x.claimed + amount } : x)),
      }));
      return amount;
    },
    [accrued],
  );

  const withdraw = useCallback(
    (positionId: string) => {
      const p = stateRef.current.positions.find((x) => x.id === positionId);
      if (!p) throw new Error("Position not found.");
      if (p.withdrawnAt) throw new Error("Position already withdrawn.");
      const m = marketsRef.current.find((x) => x.id === p.marketId);
      const t = now();
      const unlocked = t >= p.createdAt + p.lockDays * DAY || (m && marketStatus(m, dayOffset()) === "completed");
      if (!unlocked) throw new Error("This position is still within its minimum commitment period.");
      const unclaimed = m ? Math.max(0, accruedFor(p, m, t) - p.claimed) : 0;
      setState((st) => ({
        ...st,
        balance: st.balance + p.amount + unclaimed,
        positions: st.positions.map((x) => (x.id === positionId ? { ...x, withdrawnAt: t, claimed: x.claimed + unclaimed } : x)),
      }));
    },
    [now, dayOffset],
  );

  const createCampaign = useCallback((input: CampaignInput) => {
    const s = stateRef.current;
    if (!s.connected) throw new Error("Connect a wallet first.");
    if (input.rewardBudget > s.balance) throw new Error("Reward budget exceeds your demo balance.");
    const m: Market = {
      id: `local-${input.symbol.toLowerCase()}-${Date.now().toString(36)}`,
      base: { symbol: input.symbol, name: `${input.name} (demo)`, hue: hashHue(input.symbol) },
      quote: input.quote,
      poolType: input.poolType,
      feeTierBps: input.feeTierBps,
      committed: 0,
      target: input.target,
      rewardBudget: input.rewardBudget,
      rewardToken: input.rewardToken,
      durationDays: input.durationDays,
      lockDays: input.lockDays,
      minCommitment: input.minCommitment,
      providers: 0,
      startOffsetDays: input.startOffsetDays,
      summary: `Campaign created in this browser for ${input.symbol}/${input.quote}. Mint ${input.mint.slice(0, 4)}…${input.mint.slice(-4)} (not verified in demo mode).`,
      demo: true,
      createdLocally: true,
    };
    setState((st) => ({ ...st, balance: st.balance - input.rewardBudget, campaigns: [m, ...st.campaigns] }));
    return m;
  }, []);

  const advanceClock = useCallback((days: number) => setState((s) => ({ ...s, clockOffsetDays: Math.max(0, s.clockOffsetDays + days) })), []);
  const resetDemo = useCallback(() => setState({ ...initial }), []);

  const value: DemoState = {
    ...state,
    hydrated,
    wallet: connecting ? "connecting" : state.connected ? "connected" : "disconnected",
    now,
    dayOffset,
    markets,
    getMarket,
    connect,
    disconnect,
    commit,
    withdraw,
    claim,
    createCampaign,
    advanceClock,
    resetDemo,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

/** Re-renders on an interval so time-based values (accruals, countdowns) stay current. */
export function useTick(ms = 1000) {
  const [, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}

/**
 * Pro-rata demo accrual: the position's share of current committed liquidity,
 * applied to the reward budget released while the position was in the window.
 */
export function accruedFor(p: Position, m: Market, now: number) {
  const { start, end } = marketWindow(m, demoEpoch());
  const from = Math.max(p.createdAt, start);
  const to = Math.min(p.withdrawnAt ?? now, now, end);
  if (to <= from || m.committed <= 0) return 0;
  const share = p.amount / Math.max(m.committed, p.amount);
  const released = (m.rewardBudget * (to - from)) / (m.durationDays * DAY);
  return share * released;
}

export function unlockAt(p: Position) {
  return p.createdAt + p.lockDays * DAY;
}

function hashHue(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

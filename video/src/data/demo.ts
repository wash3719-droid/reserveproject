/**
 * Demo markets for the product preview, mirrored from the Reserve app's own demo data
 * (lib/markets/demo.ts in the site repo). Every token, amount and count is fictional, shown only to
 * demonstrate the interface, and labelled on screen as demo data.
 */
export interface DemoMarket {
  base: string; quote: string; hue: number; pool: string; fee: string;
  committed: number; target: number; reward: number; rewardToken: string; days: number;
  status: "Active" | "Upcoming" | "Completed";
}
export const MARKETS: DemoMarket[] = [
  { base: "LUMA", quote: "USDC", hue: 280, pool: "Concentrated liquidity", fee: "0.05%", committed: 298_000, target: 300_000, reward: 24_000, rewardToken: "LUMA", days: 60, status: "Active" },
  { base: "AURA", quote: "SOL", hue: 38, pool: "Concentrated liquidity", fee: "0.30%", committed: 412_900, target: 500_000, reward: 42_000, rewardToken: "AURA", days: 90, status: "Active" },
  { base: "KITE", quote: "USDC", hue: 160, pool: "Concentrated liquidity", fee: "0.25%", committed: 186_400, target: 250_000, reward: 18_000, rewardToken: "USDC", days: 60, status: "Active" },
  { base: "MERID", quote: "USDC", hue: 210, pool: "Constant product", fee: "0.30%", committed: 74_250, target: 150_000, reward: 9_500, rewardToken: "USDC", days: 30, status: "Active" },
  { base: "NOVA", quote: "USDC", hue: 12, pool: "Dynamic liquidity", fee: "1.00%", committed: 31_200, target: 80_000, reward: 5_200, rewardToken: "USDC", days: 30, status: "Active" },
  { base: "FERN", quote: "SOL", hue: 120, pool: "Concentrated liquidity", fee: "0.30%", committed: 0, target: 120_000, reward: 8_000, rewardToken: "FERN", days: 45, status: "Upcoming" },
];

/** The campaign a project creates in the demo (steps 2–3). VALE is a fictional demo token. */
export const NEW_CAMPAIGN = { base: "VALE", quote: "USDC", hue: 95, target: 250_000, reward: 18_000, rewardToken: "USDC", days: 60, perDay: 300, starts: "Dec 3, 2026", expires: "Feb 1, 2027" };
/** The commitment made in the demo (steps 4–5): $5,000 into KITE / USDC, as in the app's demo. */
export const KITE = MARKETS[2];
export const COMMIT = { amount: 5_000, lockDays: 14, unlocks: "Dec 17, 2026", perDay: 300 };
export const shareAfter = COMMIT.amount / (KITE.committed + COMMIT.amount); // 2.61%

export const usd = (v: number, cents = false) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
export const num = (v: number) => Math.round(v).toLocaleString("en-US");
export function compactUsd(v: number) {
  const t = (n: number) => n.toFixed(n >= 100 ? 0 : 1).replace(/\.0$/, "");
  if (Math.abs(v) >= 1e6) return `$${t(v / 1e6)}M`;
  if (Math.abs(v) >= 1e3) return `$${t(v / 1e3)}K`;
  return usd(v);
}

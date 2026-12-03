export type MarketStatus = "active" | "upcoming" | "completed";

export type QuoteAsset = "SOL" | "USDC";

export interface TokenMeta {
  symbol: string;
  name: string;
  /** Hue used to tint the generated token mark. */
  hue: number;
}

export interface Market {
  id: string;
  base: TokenMeta;
  quote: QuoteAsset;
  /** Generic pool description. Venue integrations are not implemented. */
  poolType: string;
  feeTierBps: number;
  /** USD value of liquidity committed so far. */
  committed: number;
  /** USD value of liquidity the campaign is seeking. */
  target: number;
  /** USD value of the funded reward budget. */
  rewardBudget: number;
  rewardToken: string;
  durationDays: number;
  /** Minimum time a commitment stays in the campaign before it can be withdrawn. */
  lockDays: number;
  minCommitment: number;
  providers: number;
  /** Campaign start relative to the demo epoch (start of the viewer's current day). */
  startOffsetDays: number;
  summary: string;
  /** Always true for demonstration data. */
  demo: true;
  /** Set for campaigns created in this browser through the demo app. */
  createdLocally?: boolean;
}

/** Source of market data. Only the demo implementation exists today. */
export interface MarketSource {
  readonly kind: "demo" | "live";
  listMarkets(): Promise<Market[]>;
  getMarket(id: string): Promise<Market | undefined>;
}

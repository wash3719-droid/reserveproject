/**
 * Every word in the film. The narration script is used verbatim; on-screen type quotes it.
 */
export const BRAND = {
  name: "Reserve",
  wordmark: "reserve",
  ticker: "$RESERVE",
  tagline: "Liquidity, on demand.",
  chain: "Built on Solana",
  /**
   * Official website URL for the end card. No official URL has been confirmed yet, so the end card
   * leaves the slot out. Set this (e.g. "example.xyz") and re-render to show it.
   */
  url: null as string | null,
  /** Required label: the app is not live, every interface shot uses demo data. */
  previewLabel: "Product preview",
  demoLabel: "Demo data",
  disclaimer: "Product preview. Interface shown with demo data. Not live.",
} as const;

/**
 * Every word in the film. The narration script is used verbatim; on-screen type quotes it.
 */
export const BRAND = {
  name: "Reserve",
  wordmark: "reserve",
  ticker: "$RESERVE",
  tagline: "Liquidity, on demand.",
  chain: "Built on Solana",
  /** Official website and X account, shown on the end card. Set to null to leave a slot out. */
  url: "reservesol.com" as string | null,
  x: "@reserveproject1" as string | null,
  /** Required label: the app is not live, every interface shot uses demo data. */
  previewLabel: "Product preview",
  demoLabel: "Demo data",
  disclaimer: "Product preview. App interface shown with demo data.",
} as const;

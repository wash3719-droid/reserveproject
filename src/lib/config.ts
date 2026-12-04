/**
 * Site-wide configuration.
 *
 * Official links and the token address are intentionally `null` until they are
 * published through Reserve's official channels. Components render an explicit
 * "not yet published" state rather than a placeholder link or invented value.
 */
export const siteConfig = {
  name: "Reserve",
  title: "Reserve — The liquidity layer for Solana",
  description:
    "Reserve is an open liquidity marketplace connecting Solana projects with independent capital providers. Create markets, incentivize liquidity, and put capital to work.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  links: {
    x: "https://x.com/reserveproject1" as string | null,
    github: null as string | null,
  },
  token: {
    symbol: "RESERVE",
    /** Official SPL mint address. Do not fill in until officially announced. */
    mintAddress: null as string | null,
  },
  /**
   * "demo" renders clearly labeled demonstration data and never submits
   * transactions. "live" is reserved for audited contracts and verified
   * integrations, and is not implemented yet.
   */
  dataMode: "demo" as "demo" | "live",
} as const;

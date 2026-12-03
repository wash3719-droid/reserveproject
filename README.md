# Reserve

Website and demonstration app for Reserve, an open liquidity marketplace on Solana.

- `/` — landing page
- `/app` — markets, market detail, create campaign, positions, portfolio (demonstration mode)
- `/docs` — draft protocol documentation
- `/legal/*` — placeholder legal pages

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide, Geist.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Demo data vs. production

- All markets come from `src/lib/markets/demo.ts` and are fictional. Each is flagged `demo: true` and labeled in the UI.
- Markets are read through the `MarketSource` interface (`src/lib/markets/types.ts`). Add a live implementation there once programs are deployed and audited.
- App state (demo wallet, positions, created campaigns) lives in `localStorage` via `src/components/app/store.tsx`. Nothing is signed or sent to Solana, and the UI never asks for keys or seed phrases.
- Protocol metrics on the landing page show em dashes until a live data source exists.

## Things to fill in before launch

`src/lib/config.ts` holds values that are intentionally empty until they're official:

- `links.x`, `links.github` — official social links (rendered as "pending" until set)
- `token.mintAddress` — official $RESERVE mint (the copy component stays disabled until set)
- `NEXT_PUBLIC_SITE_URL` — canonical URL for metadata

Legal pages are placeholders and need review by counsel.

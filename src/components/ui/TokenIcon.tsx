import { cn } from "@/lib/cn";

const QUOTE_HUES: Record<string, number> = { SOL: 265, USDC: 215 };

/**
 * Generated token mark. Demo tokens have no official artwork, so each gets a
 * restrained monogram tinted by a per-token hue.
 */
export function TokenIcon({ symbol, hue, size = 24, className }: { symbol: string; hue?: number; size?: number; className?: string }) {
  const h = hue ?? QUOTE_HUES[symbol] ?? 140;
  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full font-mono font-medium", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: `hsl(${h} 14% 16%)`,
        color: `hsl(${h} 38% 78%)`,
        boxShadow: `inset 0 0 0 1px hsl(${h} 16% 26%)`,
      }}
    >
      {symbol.slice(0, 1)}
    </span>
  );
}

export function PairIcon({ base, quote, hue, size = 24 }: { base: string; quote: string; hue?: number; size?: number }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: Math.round(size * 1.7), height: size }}>
      <TokenIcon symbol={base} hue={hue} size={size} className="absolute left-0 top-0 z-10 ring-2 ring-bg" />
      <TokenIcon symbol={quote} size={size} className="absolute right-0 top-0" />
    </span>
  );
}

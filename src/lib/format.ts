const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUsd(value: number, opts: { cents?: boolean } = {}) {
  return opts.cents ? usd2.format(value) : usd0.format(value);
}

export function formatCompactUsd(value: number) {
  if (Math.abs(value) >= 1_000_000) return `$${trim(value / 1_000_000)}M`;
  if (Math.abs(value) >= 1_000) return `$${trim(value / 1_000)}K`;
  return usd0.format(value);
}

export function formatInt(value: number) {
  return int.format(value);
}

export function formatPct(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

function trim(n: number) {
  return n.toFixed(n >= 100 ? 0 : 1).replace(/\.0$/, "");
}

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const shortDateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatDate(ms: number) {
  return dateFmt.format(new Date(ms));
}
export function formatShortDate(ms: number) {
  return shortDateFmt.format(new Date(ms));
}

export const DAY = 86_400_000;

export function formatRemaining(ms: number) {
  if (ms <= 0) return "Ended";
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / 3_600_000);
  if (d >= 1) return `${d}d ${h}h`;
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

export function shortAddress(addr: string) {
  return addr.length > 12 ? `${addr.slice(0, 4)}…${addr.slice(-4)}` : addr;
}

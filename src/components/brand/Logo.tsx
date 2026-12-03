import { cn } from "@/lib/cn";

/**
 * Reserve mark: a reservoir holding three strata of liquidity, deepest at the
 * base. Single-colour by design so it reads in monochrome and at 16px.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect x="2.25" y="2.25" width="27.5" height="27.5" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="8" y="11" width="9" height="3" rx="1" fill="currentColor" />
      <rect x="8" y="16" width="12.5" height="3" rx="1" fill="currentColor" />
      <rect x="8" y="21" width="16" height="3" rx="1" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-fg", className)}>
      <LogoMark className={cn("h-[22px] w-[22px]", markClassName)} />
      <span className="text-[17px] font-medium tracking-[-0.03em] leading-none">reserve</span>
    </span>
  );
}

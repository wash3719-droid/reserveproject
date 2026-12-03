import { cn } from "@/lib/cn";

export function Progress({ value, className, muted }: { value: number; className?: string; muted?: boolean }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn("relative block h-[3px] w-full overflow-hidden rounded-full bg-line", className)}
    >
      <span
        className={cn("absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out", muted ? "bg-muted/60" : "bg-accent")}
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}

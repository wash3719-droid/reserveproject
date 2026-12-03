import type { MarketStatus } from "@/lib/markets/types";
import { cn } from "@/lib/cn";

const label: Record<MarketStatus, string> = { active: "Active", upcoming: "Upcoming", completed: "Completed" };

export function StatusPill({ status, className }: { status: MarketStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12.5px]", status === "active" ? "text-fg" : "text-muted", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "active" && "bg-accent",
          status === "upcoming" && "border border-muted",
          status === "completed" && "bg-faint",
        )}
      />
      {label[status]}
    </span>
  );
}

export function DemoTag({ className, children = "Demo data" }: { className?: string; children?: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border border-[#3b3624] bg-[#16150f] px-1.5 py-[3px] font-mono text-[10.5px] uppercase leading-none tracking-[0.06em] text-warn",
        className,
      )}
    >
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-warn" />
      {children}
    </span>
  );
}

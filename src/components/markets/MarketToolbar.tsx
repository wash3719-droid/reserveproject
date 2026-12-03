"use client";

import { Search, X } from "lucide-react";
import type { StatusFilter } from "./useMarketQuery";
import { cn } from "@/lib/cn";

const filters: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
];

export function MarketToolbar({
  query,
  setQuery,
  status,
  setStatus,
  counts,
  className,
}: {
  query: string;
  setQuery: (q: string) => void;
  status: StatusFilter;
  setStatus: (s: StatusFilter) => void;
  counts: Record<StatusFilter, number>;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div role="tablist" aria-label="Filter by campaign status" className="scrollbar-none -mx-1 flex overflow-x-auto px-1">
        <div className="inline-flex rounded-[8px] border border-line p-[3px]">
          {filters.map((f) => {
            const active = status === f.key;
            return (
              <button
                key={f.key}
                role="tab"
                aria-selected={active}
                onClick={() => setStatus(f.key)}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-[5px] px-3 text-[13px] transition-colors duration-200",
                  active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
                )}
              >
                {f.label}
                <span className={cn("num text-[11px]", active ? "text-accent" : "text-faint")}>{counts[f.key]}</span>
              </button>
            );
          })}
        </div>
      </div>
      <label className="relative flex h-9 w-full items-center sm:w-64">
        <span className="sr-only">Search markets</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-faint" strokeWidth={1.75} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search token, pair, pool"
          className="h-full w-full rounded-[7px] border border-line bg-transparent pl-8 pr-8 text-[13.5px] text-fg placeholder:text-faint transition-colors focus:border-[#3a403a] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 rounded p-1 text-faint hover:text-fg">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </label>
    </div>
  );
}

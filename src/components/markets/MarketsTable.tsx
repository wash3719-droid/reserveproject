"use client";

import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Market, MarketStatus } from "@/lib/markets/types";
import { fillRatio } from "@/lib/markets/demo";
import { formatCompactUsd, formatPct } from "@/lib/format";
import { PairIcon } from "@/components/ui/TokenIcon";
import { Progress } from "@/components/ui/Progress";
import { StatusPill } from "@/components/ui/Status";
import type { SortKey } from "./useMarketQuery";
import { cn } from "@/lib/cn";

type Row = { market: Market; status: MarketStatus };

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "market", label: "Market" },
  { key: "committed", label: "Liquidity committed" },
  { key: "target", label: "Target liquidity", align: "right" },
  { key: "rewardBudget", label: "Reward budget", align: "right" },
  { key: "durationDays", label: "Duration", align: "right" },
  { key: "status", label: "Status" },
];

export function MarketsTable({
  rows,
  sort,
  onSort,
  onSelect,
  selectedId,
  loading,
  onReset,
}: {
  rows: Row[];
  sort: { key: SortKey; dir: "asc" | "desc" };
  onSort: (k: SortKey) => void;
  onSelect: (m: Market) => void;
  selectedId?: string;
  loading?: boolean;
  onReset?: () => void;
}) {
  const reduce = useReducedMotion();

  if (loading) return <TableSkeleton />;

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 border-y border-line py-20 text-center">
        <p className="text-[15px] text-fg">No markets match these filters.</p>
        <p className="text-[13.5px] text-muted">Try a different search term or status.</p>
        {onReset && (
          <button onClick={onReset} className="mt-2 text-[13.5px] text-accent hover:underline">
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Liquidity markets. Demonstration data.</caption>
          <colgroup>
            <col className="w-[25%]" />
            <col className="w-[18%]" />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
            <col className="w-[10%]" />
            <col className="w-[12%]" />
            <col className="w-[9%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-line">
              {columns.map((c) => {
                const active = sort.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                    className={cn("pb-3 pt-1 font-normal", c.align === "right" && "text-right", c.key === "status" && "pl-5", c.key === "committed" && "pr-6")}
                  >
                    <button
                      onClick={() => onSort(c.key)}
                      className={cn(
                        "inline-flex items-center gap-1 text-[12px] transition-colors",
                        active ? "text-fg" : "text-muted hover:text-fg",
                        c.align === "right" && "flex-row-reverse",
                      )}
                    >
                      {c.label}
                      <span className={cn("inline-flex w-3 justify-center", !active && "opacity-0")}>
                        {sort.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                      </span>
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="pb-3 pt-1 text-right text-[12px] font-normal text-muted">
                <span className="sr-only">View market</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {rows.map(({ market: m, status }) => {
                const fill = fillRatio(m);
                const selected = selectedId === m.id;
                return (
                  <motion.tr
                    key={m.id}
                    layout={reduce ? false : "position"}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => onSelect(m)}
                    className={cn(
                      "group cursor-pointer border-b border-line-2 transition-colors duration-150",
                      selected ? "bg-surface" : "hover:bg-bg-2",
                    )}
                  >
                    <td className="py-4 pr-3">
                      <div className="flex items-center gap-3">
                        <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={24} />
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium tracking-[-0.01em]">
                            {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
                          </p>
                          <p className="truncate font-mono text-[11px] text-faint">
                            {m.poolType} · {(m.feeTierBps / 100).toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="num text-[13.5px]">{formatCompactUsd(m.committed)}</span>
                        <span className="num text-[11px] text-muted">{formatPct(fill, 0)}</span>
                      </div>
                      <Progress value={fill} muted={status !== "active"} className="mt-2" />
                    </td>
                    <td className="num py-4 text-right text-[13.5px] text-fg-2">{formatCompactUsd(m.target)}</td>
                    <td className="py-4 text-right">
                      <span className="num text-[13.5px] text-fg-2">{formatCompactUsd(m.rewardBudget)}</span>
                      <span className="block font-mono text-[10.5px] text-faint">in {m.rewardToken}</span>
                    </td>
                    <td className="num py-4 text-right text-[13.5px] text-fg-2">{m.durationDays}d</td>
                    <td className="py-4 pl-5">
                      <StatusPill status={status} />
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(m);
                        }}
                        aria-label={`View ${m.base.symbol}/${m.quote} market`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] text-muted transition-colors group-hover:text-fg"
                      >
                        View <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="divide-y divide-line-2 border-y border-line md:hidden">
        {rows.map(({ market: m, status }) => {
          const fill = fillRatio(m);
          return (
            <li key={m.id}>
              <button onClick={() => onSelect(m)} className="w-full py-4 text-left active:bg-bg-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PairIcon base={m.base.symbol} quote={m.quote} hue={m.base.hue} size={22} />
                    <p className="truncate text-[14.5px] font-medium">
                      {m.base.symbol} <span className="text-muted">/ {m.quote}</span>
                    </p>
                  </div>
                  <StatusPill status={status} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="num text-[13px]">
                    {formatCompactUsd(m.committed)} <span className="text-faint">/ {formatCompactUsd(m.target)}</span>
                  </span>
                  <span className="num text-[12px] text-muted">
                    {formatCompactUsd(m.rewardBudget)} · {m.durationDays}d
                  </span>
                </div>
                <Progress value={fill} muted={status !== "active"} className="mt-2" />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading markets" className="border-t border-line">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-6 border-b border-line-2 py-[18px]">
          <div className="skeleton h-6 w-10 rounded-full" />
          <div className="skeleton h-3 w-28" />
          <div className="skeleton ml-auto h-3 w-24" />
          <div className="skeleton hidden h-3 w-16 md:block" />
          <div className="skeleton hidden h-3 w-16 md:block" />
          <div className="skeleton hidden h-3 w-12 md:block" />
        </div>
      ))}
    </div>
  );
}

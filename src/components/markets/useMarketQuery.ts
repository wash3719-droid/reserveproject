"use client";

import { useMemo, useState } from "react";
import type { Market, MarketStatus } from "@/lib/markets/types";
import { fillRatio, marketStatus } from "@/lib/markets/demo";

export type SortKey = "market" | "committed" | "target" | "rewardBudget" | "durationDays" | "status";
export type StatusFilter = "all" | MarketStatus;

const statusOrder: Record<MarketStatus, number> = { active: 0, upcoming: 1, completed: 2 };

export function useMarketQuery(markets: Market[], dayOffset = 0) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "status", dir: "asc" });

  const withStatus = useMemo(() => markets.map((m) => ({ market: m, status: marketStatus(m, dayOffset) })), [markets, dayOffset]);

  const counts = useMemo(() => {
    const c = { all: withStatus.length, active: 0, upcoming: 0, completed: 0 };
    withStatus.forEach((r) => c[r.status]++);
    return c;
  }, [withStatus]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = withStatus.filter(({ market: m, status: s }) => {
      if (status !== "all" && s !== status) return false;
      if (!q) return true;
      return [m.base.symbol, m.base.name, m.quote, m.poolType, m.rewardToken].some((f) => f.toLowerCase().includes(q));
    });
    const dir = sort.dir === "asc" ? 1 : -1;
    return filtered.sort((a, b) => {
      let d = 0;
      switch (sort.key) {
        case "market":
          d = a.market.base.symbol.localeCompare(b.market.base.symbol);
          break;
        case "status":
          d = statusOrder[a.status] - statusOrder[b.status] || fillRatio(b.market) - fillRatio(a.market);
          break;
        default:
          d = a.market[sort.key] - b.market[sort.key];
      }
      return d * dir;
    });
  }, [withStatus, query, status, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "market" || key === "status" ? "asc" : "desc" }));

  return { rows, counts, query, setQuery, status, setStatus, sort, toggleSort };
}

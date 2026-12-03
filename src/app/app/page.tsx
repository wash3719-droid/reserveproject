"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { useDemo } from "@/components/app/store";
import { PageHeader, StatStrip } from "@/components/app/PageHeader";
import { MarketToolbar } from "@/components/markets/MarketToolbar";
import { MarketsTable } from "@/components/markets/MarketsTable";
import { useMarketQuery } from "@/components/markets/useMarketQuery";
import { ButtonLink, Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/Status";
import { demoSource, marketStatus } from "@/lib/markets/demo";
import { formatCompactUsd } from "@/lib/format";

export default function MarketsPage() {
  const router = useRouter();
  const { markets, dayOffset, hydrated } = useDemo();
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  // Load through the data source interface so loading and error states are real code paths.
  useEffect(() => {
    let cancelled = false;
    setState("loading");
    demoSource
      .listMarkets()
      .then(() => !cancelled && setState("ready"))
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const offset = hydrated ? dayOffset() : 0;
  const q = useMarketQuery(markets, offset);
  const active = markets.filter((m) => marketStatus(m, offset) === "active");

  return (
    <div className="space-y-8">
      <PageHeader
        title="Markets"
        description="Liquidity campaigns open for commitments. Select a market to review its terms and commit."
        actions={
          <ButtonLink href="/app/create" variant="secondary" size="sm">
            <Plus className="h-3.5 w-3.5" /> Create campaign
          </ButtonLink>
        }
      />

      <StatStrip
        items={[
          { label: "Active campaigns", value: state === "ready" ? active.length : "—", hint: <DemoTag /> },
          { label: "Liquidity committed", value: state === "ready" ? formatCompactUsd(markets.reduce((s, m) => s + m.committed, 0)) : "—", hint: "Across all demo markets" },
          { label: "Open capacity", value: state === "ready" ? formatCompactUsd(active.reduce((s, m) => s + Math.max(0, m.target - m.committed), 0)) : "—", hint: "Active campaigns only" },
          { label: "Reward budgets", value: state === "ready" ? formatCompactUsd(active.reduce((s, m) => s + m.rewardBudget, 0)) : "—", hint: "Funded, active campaigns" },
        ]}
      />

      <section aria-label="Market list" className="rounded-[12px] border border-line">
        <div className="border-b border-line p-4 sm:px-5">
          <MarketToolbar query={q.query} setQuery={q.setQuery} status={q.status} setStatus={q.setStatus} counts={q.counts} />
        </div>
        <div className="px-4 pb-2 pt-4 sm:px-5">
          {state === "error" ? (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
              <p className="text-[15px]">Markets could not be loaded.</p>
              <p className="text-[13px] text-muted">Check your connection and try again.</p>
              <Button variant="secondary" size="sm" onClick={() => setAttempt((a) => a + 1)}>
                <RefreshCw className="h-3.5 w-3.5" /> Retry
              </Button>
            </div>
          ) : (
            <MarketsTable
              rows={q.rows}
              sort={q.sort}
              onSort={q.toggleSort}
              onSelect={(m) => router.push(`/app/market?id=${m.id}`)}
              loading={state === "loading"}
              onReset={() => {
                q.setQuery("");
                q.setStatus("all");
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}

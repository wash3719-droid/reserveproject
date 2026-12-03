"use client";

import { useCallback, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { DemoTag } from "@/components/ui/Status";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { MarketToolbar } from "@/components/markets/MarketToolbar";
import { MarketsTable } from "@/components/markets/MarketsTable";
import { MarketDrawer } from "@/components/markets/MarketDrawer";
import { useMarketQuery } from "@/components/markets/useMarketQuery";
import { DEMO_MARKETS, marketStatus } from "@/lib/markets/demo";
import type { Market } from "@/lib/markets/types";

export function MarketplacePreview() {
  const q = useMarketQuery(DEMO_MARKETS);
  const [selected, setSelected] = useState<Market | null>(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <section id="markets" aria-labelledby="markets-title" className="scroll-mt-16 border-b border-line">
      <Container className="py-24 sm:py-32">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Marketplace</p>
            <h2 id="markets-title" className="h-section mt-5 text-[clamp(2.25rem,4.4vw,3.6rem)]">
              Discover liquidity markets.
            </h2>
          </div>
          <div className="flex max-w-md flex-col gap-3 lg:items-end lg:text-right">
            <DemoTag className="self-start lg:self-end">Demonstration markets</DemoTag>
            <p className="text-[13.5px] leading-relaxed text-muted">
              Markets below are fictional and shown to demonstrate the interface. Live campaigns will appear here once on-chain programs are deployed.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-12 rounded-[10px] border border-line bg-bg-2/50">
          <div className="border-b border-line p-4 sm:px-6">
            <MarketToolbar query={q.query} setQuery={q.setQuery} status={q.status} setStatus={q.setStatus} counts={q.counts} />
          </div>
          <div className="px-4 pb-2 pt-4 sm:px-6">
            <MarketsTable
              rows={q.rows}
              sort={q.sort}
              onSort={q.toggleSort}
              onSelect={setSelected}
              selectedId={selected?.id}
              onReset={() => {
                q.setQuery("");
                q.setStatus("all");
              }}
            />
          </div>
          <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="font-mono text-[11px] text-faint">
              {q.rows.length} of {DEMO_MARKETS.length} markets · values in USD · demo data
            </p>
            <ButtonLink href="/app" variant="secondary" size="sm">
              Open marketplace <Arrow />
            </ButtonLink>
          </div>
        </Reveal>
      </Container>

      <MarketDrawer market={selected} status={selected ? marketStatus(selected) : undefined} onClose={close} />
    </section>
  );
}

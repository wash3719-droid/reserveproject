import { Container } from "@/components/ui/Container";

const metrics = [
  { label: "Total liquidity committed", unit: "USD" },
  { label: "Active campaigns", unit: "count" },
  { label: "Liquidity providers", unit: "wallets" },
  { label: "Rewards distributed", unit: "USD" },
];

/**
 * Protocol metrics. Reserve is pre-launch, so no on-chain figures exist yet.
 * Values render as em dashes until a live data source is connected.
 */
export function Metrics() {
  return (
    <section aria-labelledby="metrics-title" className="border-b border-line">
      <h2 id="metrics-title" className="sr-only">
        Protocol metrics
      </h2>
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {metrics.map((m, i) => (
            <div
              key={m.label}
              className={[
                "py-8 sm:py-10",
                i % 2 === 1 ? "border-l border-line pl-5 sm:pl-8" : "pr-5 sm:pr-8",
                i >= 2 ? "border-t border-line lg:border-t-0" : "",
                i === 2 ? "lg:border-l lg:pl-8" : "",
                i > 0 ? "lg:pl-8" : "",
              ].join(" ")}
            >
              <dt className="text-[13px] text-muted">{m.label}</dt>
              <dd className="mt-3 flex items-baseline gap-2">
                <span className="num text-[34px] font-normal leading-none text-fg-2" aria-label="Not yet available">
                  —
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-faint">{m.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-3.5 font-mono text-[11px] text-faint">
          <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.08em]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full border border-muted" />
            Pre-launch
          </span>
          <span>Metrics will be read directly from on-chain program state once Reserve is deployed. No figures are estimated.</span>
        </p>
      </Container>
    </section>
  );
}

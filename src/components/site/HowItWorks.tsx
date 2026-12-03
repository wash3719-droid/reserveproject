import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { CampaignLifecycle } from "@/components/viz/CampaignLifecycle";

const steps = [
  {
    n: "01",
    title: "Create a campaign",
    body: "Projects define their liquidity requirements, eligible pools, reward budget, and campaign duration.",
    meta: ["Target liquidity", "Eligible pools", "Reward budget", "Duration"],
  },
  {
    n: "02",
    title: "Commit liquidity",
    body: "Independent liquidity providers discover campaigns and commit eligible capital or supported liquidity positions.",
    meta: ["Discover", "Evaluate terms", "Commit"],
  },
  {
    n: "03",
    title: "Earn incentives",
    body: "Participants receive funded campaign incentives and applicable trading fees, subject to campaign terms and liquidity risks.",
    meta: ["Accrue", "Settle", "Withdraw"],
  },
];

export function HowItWorks() {
  return (
    <section id="protocol" aria-labelledby="how-title" className="scroll-mt-16 border-b border-line">
      <Container className="py-24 sm:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <p className="eyebrow">How Reserve works</p>
                <h2 id="how-title" className="h-section mt-5 max-w-[14ch] text-[clamp(2.25rem,4.4vw,3.6rem)]">
                  A better way to access liquidity.
                </h2>
                <p className="mt-6 max-w-[30rem] text-[16px] leading-[1.65] text-muted">
                  An open marketplace where projects source liquidity and capital providers discover new opportunities.
                </p>
              </Reveal>
            </div>
          </div>

          <ol className="lg:col-span-7">
            {steps.map((s, i) => (
              <li key={s.n} className="border-t border-line last:border-b">
                <Reveal delay={i * 0.06} className="grid grid-cols-[3.5rem_1fr] gap-x-4 py-9 sm:grid-cols-[5.5rem_1fr] sm:py-11">
                  <span className="num pt-1 text-[13px] text-accent">{s.n}</span>
                  <div>
                    <h3 className="text-[24px] font-medium tracking-[-0.03em] sm:text-[28px]">{s.title}</h3>
                    <p className="mt-3 max-w-[34rem] text-[15.5px] leading-[1.65] text-muted">{s.body}</p>
                    <p className="mt-5 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.06em] text-faint">
                      {s.meta.map((m, j) => (
                        <span key={m}>
                          {m}
                          {j < s.meta.length - 1 && <span className="pl-2 text-line">/</span>}
                        </span>
                      ))}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal className="mt-20 sm:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="eyebrow">Capital and rewards over a campaign</p>
              <p className="mt-2 max-w-xl text-[14.5px] text-muted">
                Reward budgets are funded up front and released across the campaign window. Liquidity accrues against a public target.
              </p>
            </div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-faint">Illustrative</span>
          </div>
          <div className="scrollbar-none -mx-5 overflow-x-auto px-5 pt-8 sm:mx-0 sm:px-0">
            <CampaignLifecycle />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

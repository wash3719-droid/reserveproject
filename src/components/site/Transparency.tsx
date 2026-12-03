import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Architecture } from "@/components/viz/Architecture";

const principles = [
  ["Verifiable on-chain commitments", "Each commitment is recorded in program state, readable by anyone with a Solana RPC."],
  ["Transparent reward budgets", "Budgets are escrowed before a campaign opens, so funding can be checked rather than trusted."],
  ["Defined commitment durations", "Minimum periods are fixed when a campaign is created and shown before you commit."],
  ["Public liquidity activity", "Commitments, withdrawals and distributions are emitted as on-chain events."],
  ["Clear settlement conditions", "Withdrawal and claim rules are set per campaign and enforced by the program, not by an operator."],
];

export function Transparency() {
  return (
    <section id="transparency" aria-labelledby="transparency-title" className="scroll-mt-16 border-b border-line">
      <Container className="py-24 sm:py-32">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Infrastructure</p>
            <h2 id="transparency-title" className="h-section mt-5 text-[clamp(2.25rem,4.4vw,3.6rem)]">
              Transparent by design.
            </h2>
          </div>
          <p className="text-[15.5px] leading-[1.65] text-muted lg:col-span-5">
            The protocol is being designed so every term that affects your capital lives on-chain and can be verified independently.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-16 lg:grid-cols-12 lg:gap-10">
          <ol className="lg:col-span-6">
            {principles.map(([t, d], i) => (
              <li key={t} className="border-t border-line last:border-b">
                <Reveal delay={i * 0.05} className="grid grid-cols-[2.5rem_1fr] gap-x-3 py-6">
                  <span className="num pt-[3px] text-[11.5px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[16.5px] font-medium tracking-[-0.02em]">{t}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <div className="rounded-[12px] border border-line bg-bg-2/60 p-5 sm:p-7">
              <Architecture />
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-faint">
              Intended architecture, subject to change. No Reserve programs have been audited or deployed to mainnet yet.
            </p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

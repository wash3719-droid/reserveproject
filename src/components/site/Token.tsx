import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { ContractAddress } from "./ContractAddress";

const utility = [
  ["Campaign fee discounts", "Reduced fees for projects creating campaigns."],
  ["Protocol governance", "Votes on parameters such as eligible venues and fee settings."],
  ["Ecosystem incentives", "Grants and incentives for builders and integrators."],
  ["Future integrations", "Use across partner protocols as Reserve's footprint grows."],
];

export function Token() {
  return (
    <section id="token" aria-labelledby="token-title" className="scroll-mt-16 border-b border-line">
      <Container className="grid gap-14 py-24 sm:py-28 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">$RESERVE</p>
          <h2 id="token-title" className="h-section mt-5 text-[clamp(2rem,3.6vw,2.9rem)]">
            The Reserve ecosystem.
          </h2>
          <p className="mt-6 max-w-[28rem] text-[15.5px] leading-[1.65] text-muted">
            $RESERVE is the proposed native token of the Reserve ecosystem. The utility below is under consideration and none of it is implemented today. The
            marketplace is designed to work independently of the token.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Proposed $RESERVE utility and implementation status</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="pb-3 text-[12px] font-normal text-muted">
                  Potential utility
                </th>
                <th scope="col" className="pb-3 text-right text-[12px] font-normal text-muted">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {utility.map(([t, d]) => (
                <tr key={t} className="border-b border-line">
                  <td className="py-4 pr-4">
                    <p className="text-[15px] tracking-[-0.01em]">{t}</p>
                    <p className="mt-1 text-[13px] text-muted">{d}</p>
                  </td>
                  <td className="py-4 text-right align-top">
                    <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-line px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">
                      Proposed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8">
            <ContractAddress />
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-faint">
            Nothing on this page is an offer or a solicitation. Token design, supply and distribution have not been finalised and are not described here.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

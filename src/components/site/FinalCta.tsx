import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Arrow, ButtonLink } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden">
      <Container className="relative py-32 sm:py-44">
        <div aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col items-start gap-4 sm:right-8 lg:flex">
          <span className="block h-px w-[180px] bg-accent/70" />
          <span className="block h-px w-[260px] bg-line" />
          <span className="block h-px w-[340px] bg-line" />
        </div>
        <Reveal>
          <h2 id="cta-title" className="display max-w-[12ch] text-[clamp(2.75rem,7vw,6rem)]">
            Liquidity should be accessible.
          </h2>
          <p className="mt-6 text-[17px] text-muted">Build deeper markets with Reserve.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/app" size="lg">
              Launch App <Arrow />
            </ButtonLink>
            <ButtonLink href="/docs" size="lg" variant="secondary">
              Read Documentation
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

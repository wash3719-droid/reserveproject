"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FlowDiagram, FlowDiagramCompact } from "@/components/viz/FlowDiagram";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } };

  return (
    <section aria-labelledby="hero-title" className="relative">
      <Container className="pb-12 pt-14 sm:pt-20 lg:pb-14 lg:pt-20">
        <motion.p {...enter(0)} className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          Liquidity infrastructure / Solana
        </motion.p>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <motion.h1
            {...enter(0.08)}
            id="hero-title"
            className="display text-[clamp(3.25rem,9.2vw,8.5rem)] lg:col-span-8"
          >
            Liquidity,
            <br />
            <span className="text-muted">on demand.</span>
          </motion.h1>

          <motion.div {...enter(0.2)} className="lg:col-span-4 lg:pb-3">
            <p className="max-w-[26rem] text-[16.5px] leading-[1.6] text-fg-2">
              Reserve is an open liquidity marketplace connecting Solana projects with independent capital providers. Create markets, incentivize liquidity,
              and put capital to work.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/#markets" size="lg">
                Explore Markets <Arrow />
              </ButtonLink>
              <ButtonLink href="/#protocol" size="lg" variant="secondary">
                How it works
              </ButtonLink>
            </div>
          </motion.div>
        </div>
      </Container>

      <motion.div
        {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 1.2, delay: 0.35, ease } })}
        className="relative border-y border-line bg-bg-2/40"
      >
        <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <Container className="relative py-8 sm:py-10">
          <div className="mb-2 flex items-center justify-between">
            <span className="eyebrow">Liquidity routing — schematic</span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-faint">Illustrative · not live data</span>
          </div>
          <div className="hidden md:block">
            <FlowDiagram />
          </div>
          <div className="mx-auto max-w-[420px] md:hidden">
            <FlowDiagramCompact />
          </div>
        </Container>
      </motion.div>
    </section>
  );
}

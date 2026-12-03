import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { SocialLink } from "./SocialLink";

const columns = [
  {
    title: "Protocol",
    links: [
      { href: "/#markets", label: "Marketplace" },
      { href: "/app", label: "Launch App" },
      { href: "/#transparency", label: "Architecture" },
    ],
  },
  {
    title: "Build",
    links: [
      { href: "/docs/developers", label: "Developers" },
      { href: "/docs", label: "Documentation" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms", label: "Terms of Service" },
      { href: "/legal/privacy", label: "Privacy Policy" },
      { href: "/legal/risk", label: "Risk Disclosures" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <Container className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[14px] leading-relaxed text-muted">
              Reserve is an open liquidity marketplace where Solana projects fund liquidity campaigns and independent providers commit capital in return for
              incentives.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {columns.map((c) => (
              <div key={c.title}>
                <p className="eyebrow">{c.title}</p>
                <ul className="mt-4 space-y-3">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-[14px] text-fg-2 transition-colors hover:text-fg">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="eyebrow">Social</p>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <SocialLink kind="x" withLabel />
                </li>
                <li>
                  <SocialLink kind="github" withLabel />
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-[12.5px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Reserve. Pre-launch. Interfaces shown use demonstration data.</p>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-muted" />
            Built for the Solana ecosystem
          </p>
        </div>
      </Container>
    </footer>
  );
}

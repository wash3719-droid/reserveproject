"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { SocialLink } from "./SocialLink";
import { cn } from "@/lib/cn";

const links = [
  { href: "/#protocol", label: "Protocol" },
  { href: "/#markets", label: "Marketplace" },
  { href: "/docs/developers", label: "Developers" },
  { href: "/docs", label: "Documentation" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled || open ? "border-line bg-bg/85 backdrop-blur-md" : "border-line/60 bg-bg",
      )}
    >
      <div className="mx-auto grid h-[60px] w-full max-w-[1240px] grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Reserve home" className="justify-self-start rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[13.5px] text-muted transition-colors duration-200 hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4 justify-self-end">
          <SocialLink kind="x" className="hidden p-1 sm:inline-flex" />
          <ButtonLink href="/app" size="sm" className="hidden sm:inline-flex">
            Launch App <Arrow />
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="-mr-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-fg lg:hidden"
          >
            <span className="relative block h-3 w-[18px]">
              <span className={cn("absolute left-0 h-px w-full bg-current transition-transform duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
              <span className={cn("absolute left-0 h-px w-full bg-current transition-transform duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-[60px] z-40 bg-bg lg:hidden"
          >
            <nav aria-label="Mobile" className="flex h-full flex-col px-5 pb-8 pt-4 sm:px-8">
              <ul className="divide-y divide-line border-b border-line">
                {links.map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.3 }}>
                    <Link href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between py-4 text-[22px] tracking-[-0.03em]">
                      {l.label}
                      <span className="font-mono text-[11px] text-faint">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto flex items-center justify-between gap-4">
                <SocialLink kind="x" withLabel className="text-[14px]" />
                <ButtonLink href="/app" size="md" onClick={() => setOpen(false)}>
                  Launch App <Arrow />
                </ButtonLink>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

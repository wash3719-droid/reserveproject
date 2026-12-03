"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { WalletButton } from "./Wallet";
import { useOpenWallet } from "./WalletContext";
import { useDemo } from "./store";
import { formatInt } from "@/lib/format";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/app", label: "Markets", match: (p: string) => p === "/app" || p.startsWith("/app/markets") },
  { href: "/app/create", label: "Create Campaign", match: (p: string) => p.startsWith("/app/create") },
  { href: "/app/positions", label: "My Positions", match: (p: string) => p.startsWith("/app/positions") },
  { href: "/app/portfolio", label: "Portfolio", match: (p: string) => p.startsWith("/app/portfolio") },
];

export function AppHeader() {
  const pathname = usePathname();
  const openWallet = useOpenWallet();
  const { positions, hydrated } = useDemo();
  const open = positions.filter((p) => !p.withdrawnAt).length;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Reserve home" className="flex items-center gap-2 rounded-md">
          <LogoMark className="h-[20px] w-[20px]" />
          <span className="text-[15px] font-medium tracking-[-0.03em]">reserve</span>
        </Link>
        <nav aria-label="App" className="hidden h-full md:block">
          <ul className="flex h-full items-center gap-1">
            {tabs.map((t) => {
              const active = t.match(pathname);
              return (
                <li key={t.href} className="relative h-full">
                  <Link
                    href={t.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex h-full items-center gap-1.5 px-3 text-[13.5px] transition-colors", active ? "text-fg" : "text-muted hover:text-fg")}
                  >
                    {t.label}
                    {t.href === "/app/positions" && hydrated && open > 0 && <span className="num text-[11px] text-accent">{formatInt(open)}</span>}
                  </Link>
                  {active && <span className="absolute inset-x-3 -bottom-px h-px bg-fg" />}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto">
          <WalletButton onConnect={openWallet} />
        </div>
      </div>
      <nav aria-label="App" className="scrollbar-none overflow-x-auto border-t border-line md:hidden">
        <ul className="flex min-w-max px-2">
          {tabs.map((t) => {
            const active = t.match(pathname);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("relative flex h-11 items-center px-3 text-[13.5px]", active ? "text-fg" : "text-muted")}
                >
                  {t.label}
                  {active && <span className="absolute inset-x-3 bottom-0 h-px bg-fg" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

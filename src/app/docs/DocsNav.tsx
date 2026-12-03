"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS } from "@/lib/content/docs";
import { cn } from "@/lib/cn";

export function DocsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Documentation" className="lg:sticky lg:top-24 lg:self-start">
      <p className="eyebrow">Documentation</p>
      <ul className="scrollbar-none -mx-1 mt-4 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:px-0">
        {DOCS.map((d) => {
          const href = `/docs/${d.slug}`;
          const active = path === href || (path === "/docs" && d.slug === "overview");
          return (
            <li key={d.slug}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block whitespace-nowrap rounded-[6px] px-3 py-1.5 text-[14px] transition-colors lg:-ml-3",
                  active ? "bg-surface text-fg" : "text-muted hover:text-fg",
                )}
              >
                {d.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

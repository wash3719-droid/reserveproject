import { Github } from "lucide-react";
import { XIcon } from "@/components/brand/XIcon";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/cn";

/**
 * Renders the official link when configured. Until then it shows a quiet,
 * non-interactive state instead of a guessed URL.
 */
export function SocialLink({ kind, className, withLabel }: { kind: "x" | "github"; className?: string; withLabel?: boolean }) {
  const href = siteConfig.links[kind];
  const name = kind === "x" ? "X / Twitter" : "GitHub";
  const icon = kind === "x" ? <XIcon className="h-[14px] w-[14px]" /> : <Github className="h-[15px] w-[15px]" strokeWidth={1.6} />;

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={withLabel ? undefined : `Reserve on ${name}`} className={cn("inline-flex items-center gap-2 text-muted transition-colors hover:text-fg", className)}>
        {icon}
        {withLabel && <span>{name}</span>}
      </a>
    );
  }
  return (
    <span
      title={`Official ${name} link not yet published`}
      aria-label={`${name}: official link not yet published`}
      className={cn("inline-flex cursor-default items-center gap-2 text-faint", className)}
    >
      {icon}
      {withLabel && <span className="whitespace-nowrap">{name}</span>}
    </span>
  );
}

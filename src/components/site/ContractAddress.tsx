"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/lib/config";

export function ContractAddress() {
  const address = siteConfig.token.mintAddress;
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFailed(true);
      setTimeout(() => setFailed(false), 2400);
    }
  };

  return (
    <div className="rounded-[10px] border border-line bg-bg-2">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="eyebrow">Official ${siteConfig.token.symbol} mint address</p>
          <p className="num mt-2 truncate text-[14px] text-fg-2">{address ?? "Not yet announced"}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          disabled={!address}
          aria-label={address ? "Copy mint address" : "No address to copy yet"}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-[7px] border border-line px-3 text-[12.5px] text-muted transition-colors enabled:hover:border-[#3a403a] enabled:hover:text-fg disabled:opacity-40"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
          <span aria-live="polite">{copied ? "Copied" : failed ? "Copy failed" : "Copy"}</span>
        </button>
      </div>
      <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-faint sm:px-5">
        The address will be published here and through official Reserve channels only. Treat any address shared elsewhere as unverified.
      </p>
    </div>
  );
}

"use client";

import { ChevronDown, LogOut, ShieldCheck, Wallet as WalletIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog, Spinner } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/Status";
import { formatUsd } from "@/lib/format";
import { useDemo } from "./store";
import { cn } from "@/lib/cn";


export function WalletDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { wallet, connect } = useDemo();

  useEffect(() => {
    if (wallet === "connected" && open) onClose();
  }, [wallet, open, onClose]);

  return (
    <Dialog open={open} onClose={onClose} title="Connect wallet" dismissable={wallet !== "connecting"}>
      <div className="p-5">
        <button
          onClick={connect}
          disabled={wallet === "connecting"}
          data-autofocus
          className="flex w-full items-center gap-3 rounded-[10px] border border-line bg-bg p-4 text-left transition-colors hover:border-[#3a403a] disabled:cursor-wait"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-line text-accent">
            {wallet === "connecting" ? <Spinner /> : <WalletIcon className="h-4 w-4" strokeWidth={1.6} />}
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-2 text-[14px]">
              Demo wallet <DemoTag>Simulated</DemoTag>
            </span>
            <span className="mt-0.5 block text-[12.5px] text-muted">
              {wallet === "connecting" ? "Connecting…" : `Starts with ${formatUsd(50_000)} in simulated USDC`}
            </span>
          </span>
        </button>

        <div className="mt-3 rounded-[10px] border border-dashed border-line p-4">
          <p className="text-[13px] text-fg-2">Solana wallets</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
            Phantom, Solflare, Backpack and other Wallet Standard wallets will be supported once audited programs are live. They are disabled in
            demonstration mode.
          </p>
        </div>

        <p className="mt-5 flex items-start gap-2 text-[12px] leading-relaxed text-faint">
          <ShieldCheck className="mt-[1px] h-3.5 w-3.5 shrink-0 text-accent" />
          Reserve will never ask for your seed phrase or private key. Anyone who does is not Reserve.
        </p>
      </div>
    </Dialog>
  );
}

export function WalletButton({ onConnect }: { onConnect: () => void }) {
  const { wallet, balance, disconnect, hydrated } = useDemo();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (!hydrated) return <div className="skeleton h-8 w-[118px]" aria-hidden="true" />;

  if (wallet !== "connected") {
    return (
      <Button size="sm" onClick={onConnect} disabled={wallet === "connecting"}>
        {wallet === "connecting" ? (
          <>
            <Spinner className="h-3.5 w-3.5" /> Connecting
          </>
        ) : (
          "Connect Wallet"
        )}
      </Button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setMenu((v) => !v)}
        aria-expanded={menu}
        aria-haspopup="menu"
        className="inline-flex h-8 items-center gap-2 rounded-[7px] border border-line px-2.5 text-[13px] transition-colors hover:border-[#3a403a]"
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="num hidden sm:inline">{formatUsd(balance)}</span>
        <span className="font-mono text-[11.5px] text-muted">demo·wallet</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition-transform", menu && "rotate-180")} />
      </button>
      {menu && (
        <div role="menu" className="absolute right-0 top-10 z-50 w-64 rounded-[10px] border border-line bg-bg-2 p-1.5 shadow-2xl">
          <div className="px-3 py-2.5">
            <p className="text-[12px] text-muted">Demo wallet</p>
            <p className="num mt-1 break-all text-[11.5px] text-fg-2">Not an on-chain address</p>
            <p className="num mt-3 text-[18px]">{formatUsd(balance, { cents: true })}</p>
            <p className="text-[11.5px] text-faint">Simulated USDC balance</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <button
            role="menuitem"
            onClick={() => {
              disconnect();
              setMenu(false);
            }}
            className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[13px] text-muted hover:bg-surface hover:text-fg"
          >
            <LogOut className="h-3.5 w-3.5" /> Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

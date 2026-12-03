"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { WalletDialog } from "./Wallet";

const Ctx = createContext<() => void>(() => {});

/** Lets any page open the shared connect-wallet dialog. */
export function WalletDialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const show = useCallback(() => setOpen(true), []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <WalletDialog open={open} onClose={close} />
    </Ctx.Provider>
  );
}

export const useOpenWallet = () => useContext(Ctx);

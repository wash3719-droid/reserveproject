import type { Metadata } from "next";
import { DemoProvider } from "@/components/app/store";
import { WalletDialogProvider } from "@/components/app/WalletContext";
import { AppHeader } from "@/components/app/AppHeader";
import { DemoBanner } from "@/components/app/DemoBanner";

export const metadata: Metadata = {
  title: { default: "App", template: "%s · Reserve App" },
  description: "Browse liquidity campaigns, create campaigns and manage positions. Demonstration mode.",
  robots: { index: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      <WalletDialogProvider>
        <div className="flex min-h-dvh flex-col">
          <AppHeader />
          <DemoBanner />
          <main id="main" className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
            {children}
          </main>
        </div>
      </WalletDialogProvider>
    </DemoProvider>
  );
}

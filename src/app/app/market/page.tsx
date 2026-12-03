import { Suspense } from "react";
import { MarketView } from "./MarketView";

export default function MarketPage() {
  return (
    <Suspense fallback={null}>
      <MarketView />
    </Suspense>
  );
}

import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Metrics } from "@/components/site/Metrics";
import { HowItWorks } from "@/components/site/HowItWorks";
import { MarketplacePreview } from "@/components/site/MarketplacePreview";
import { TwoSided } from "@/components/site/TwoSided";
import { Transparency } from "@/components/site/Transparency";
import { Token } from "@/components/site/Token";
import { FinalCta } from "@/components/site/FinalCta";
import { Footer } from "@/components/site/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Metrics />
        <HowItWorks />
        <MarketplacePreview />
        <TwoSided />
        <Transparency />
        <Token />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}

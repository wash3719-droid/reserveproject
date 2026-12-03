import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL } from "@/lib/content/docs";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { Prose } from "@/components/site/Prose";

export function generateStaticParams() {
  return Object.keys(LEGAL).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return LEGAL[slug] ? { title: LEGAL[slug].title } : {};
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = LEGAL[slug];
  if (!page) notFound();
  return (
    <>
      <Nav />
      <main id="main">
        <Container className="max-w-[820px] py-16 sm:py-24">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.04em]">{page.title}</h1>
          <div className="mt-10 border-t border-line pt-10">
            <Prose blocks={page.body} />
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

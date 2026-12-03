import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { DocsNav } from "./DocsNav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[200px_1fr] lg:gap-16">
        <DocsNav />
        <main id="main" className="min-w-0 max-w-[720px]">
          {children}
        </main>
      </Container>
      <Footer />
    </>
  );
}

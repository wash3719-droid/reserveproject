import { Nav } from "@/components/site/Nav";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main">
        <Container className="flex min-h-[70vh] flex-col items-start justify-center py-24">
          <p className="num text-[12px] text-accent">404</p>
          <h1 className="display mt-4 text-[clamp(2.5rem,6vw,4.5rem)]">This page has no liquidity.</h1>
          <p className="mt-4 text-[16px] text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
          <div className="mt-8 flex gap-3">
            <ButtonLink href="/">Back home</ButtonLink>
            <ButtonLink href="/app" variant="secondary">
              Open the app
            </ButtonLink>
          </div>
        </Container>
      </main>
    </>
  );
}

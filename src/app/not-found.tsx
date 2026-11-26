import { ActionLink } from "@/components/ui/ActionLink";
import { Container } from "@/components/ui/Container";
import { NoorArchitecture } from "@/components/visual/NoorArchitecture";

export default function NotFound() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-400 focus:top-400 focus:z-50 focus:rounded-md focus:bg-brand-primary focus:px-200 focus:py-100 focus:text-button-sm focus:text-brand-surface"
      >
        Skip to main content
      </a>
      <main id="main-content">
        <Container className="py-800">
          <section aria-labelledby="not-found-heading" className="relative mx-auto max-w-prose overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-400 shadow-card">
            <NoorArchitecture variant="portal" className="pointer-events-none absolute -right-500 -top-500 h-full w-full text-brand-gold/15" />
            <div className="relative z-10">
              <p className="text-caption-3 uppercase text-brand-gold-accessible">404</p>
              <h1 id="not-found-heading" className="mt-200 text-heading-4 text-brand-forest sm:text-heading-3">
                This page is not in the library
              </h1>
              <p className="mt-300 text-body-3 text-brand-muted">
                The address may have changed. You can return to the homepage or search across the available modules.
              </p>
              <div className="mt-400 flex flex-wrap gap-200">
                <ActionLink href="/" variant="primary">Return home</ActionLink>
                <ActionLink href="/search" variant="secondary">Search the library</ActionLink>
              </div>
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}

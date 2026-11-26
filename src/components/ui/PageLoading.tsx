import { Container } from "@/components/ui/Container";

export function PageLoading() {
  return (
    <div aria-label="Loading page" aria-busy="true">
      <section className="relative overflow-hidden bg-brand-forest pb-700 pt-800" data-brand-surface="dark">
        <img
          src="/images/home/hero-pattern.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <Container className="relative">
          <div className="h-100 w-40 animate-pulse rounded-full bg-brand-surface/15" />
          <div className="mt-400 h-200 w-48 animate-pulse rounded-full bg-brand-gold/20" />
          <div className="mt-300 h-[56px] w-2/3 animate-pulse rounded-lg bg-brand-surface/15" />
          <div className="mt-300 h-100 w-full max-w-prose animate-pulse rounded-md bg-brand-surface/10" />
          <div className="mt-100 h-100 w-4/5 max-w-prose animate-pulse rounded-md bg-brand-surface/10" />
        </Container>
      </section>
      <Container className="py-700">
        <div className="grid gap-300 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-[220px] animate-pulse rounded-2xl border border-brand-line bg-brand-surface" />
          ))}
        </div>
      </Container>
    </div>
  );
}

import { IlmArchitecture } from "@/components/visual/IlmArchitecture";

export function QuranLandingHero() {
  return (
    <section
      aria-labelledby="quran-page-title"
      data-quran-hero
      data-brand-surface="dark"
      className="relative isolate overflow-hidden rounded-2xl border border-brand-gold/30 bg-brand-forest text-brand-surface shadow-floating"
    >
      <img
        src="/images/home/hero-lattice.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.16]"
      />
      <IlmArchitecture
        variant="portal"
        className="pointer-events-none absolute -left-10 bottom-0 h-[135%] w-[360px] text-brand-gold/25"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-[-40%] h-72 w-72 rounded-full bg-brand-primary/40 blur-3xl" />

      <img
        src="/images/quran/hero-mushaf.svg"
        alt="Ornately bound Quran resting on a rehal beside a lit lantern"
        className="pointer-events-none absolute right-0 top-1/2 hidden h-[112%] w-auto max-w-[52%] -translate-y-1/2 object-contain object-right lg:block"
        loading="eager"
        decoding="async"
      />

      <div className="relative z-10 max-w-[640px] px-300 py-400 sm:px-500 sm:py-500 lg:px-700 lg:py-400">
        <div className="flex items-center gap-200">
          <p className="text-caption-3 uppercase tracking-[0.28em] text-brand-gold">The Holy Quran</p>
          <span aria-hidden="true" className="h-px w-700 bg-brand-gold/70 sm:w-900" />
        </div>
        <h1
          id="quran-page-title"
          className="mt-200 font-editorial text-[clamp(2.75rem,5vw,4.25rem)] leading-[0.98] tracking-[-0.01em] text-[#f7f1e3]"
        >
          Al-Quran
        </h1>
        <p className="mt-200 max-w-[30rem] text-body-3 text-[#e7dfcd]">
          Read, reflect and return to the words of Allah.
        </p>
      </div>

    </section>
  );
}

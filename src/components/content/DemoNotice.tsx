export function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={`relative overflow-hidden rounded-xl border border-brand-gold-accessible/60 bg-brand-ivory text-brand-forest shadow-card ${compact ? "px-200 py-100" : "px-300 py-200"}`}
      aria-label="Demonstration content notice"
    >
      <img
        src="/images/home/hero-pattern.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.06]"
      />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-25 bg-brand-gold/70" />
      <div className="relative z-10">
        <p className="text-body-4">Demonstration content</p>
        <p className="mt-100 text-body-6 text-brand-muted">
          This page shows layout and information architecture only. No Quranic verses, Hadith, translations, or authenticity grades have been added.
        </p>
      </div>
    </aside>
  );
}

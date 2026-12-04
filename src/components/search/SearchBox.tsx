export function SearchBox({
  compact = false,
  defaultValue = "",
  tone = "light",
  id,
}: {
  compact?: boolean;
  defaultValue?: string;
  tone?: "light" | "dark";
  id?: string;
}) {
  const isDark = tone === "dark";
  const inputId = id ?? (compact ? "header-search" : "page-search");

  return (
    <form action="/search" method="get" role="search" className={compact ? "w-full" : "w-full max-w-prose"}>
      <label htmlFor={inputId} className="sr-only">
        Search ILM — Islamic Library for Muslim
      </label>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          className={`pointer-events-none absolute start-100 top-1/2 h-200 w-200 -translate-y-1/2 ${isDark ? "text-brand-gold" : "text-brand-muted"}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={inputId}
          name="q"
          type="search"
          required
          maxLength={120}
          defaultValue={defaultValue}
          placeholder={compact ? "Search" : "Search Quran, Hadith, Dua and topics"}
          className={`interactive w-full rounded-xl border py-100 ps-400 pe-100 text-body-3 ${
            isDark
              ? "border-brand-gold/40 bg-brand-forest text-brand-surface placeholder:text-brand-surface/55 hover:border-brand-gold focus:border-brand-gold"
              : "border-brand-line bg-brand-surface text-brand-charcoal placeholder:text-brand-muted hover:border-brand-primary focus:border-brand-primary"
          }`}
        />
      </div>
    </form>
  );
}

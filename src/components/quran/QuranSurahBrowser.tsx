"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { StatePanel } from "@/components/ui/StatePanel";
import type { QuranSurahSummaryReadModel } from "@/modules/quran/read-models";
import { quranSurahPath } from "@/modules/quran/routes";
import { getSurahDisplayMetadata, type SurahRevelation } from "@/modules/quran/surah-metadata";

type SortMode = "surah" | "alphabetical" | "revelation";
type ViewMode = "list" | "grid";

function Seal({ number, active }: { number: number; active: boolean }) {
  return (
    <span className="relative inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full">
        <g transform="rotate(45 24 24)">
          <rect
            x="8.5"
            y="8.5"
            width="31"
            height="31"
            rx="6"
            fill={active ? "#0f3d2f" : "#f8f6ef"}
            stroke={active ? "#c6a45a" : "#c6a45a"}
            strokeWidth="1.6"
          />
        </g>
        <rect
          x="8.5"
          y="8.5"
          width="31"
          height="31"
          rx="6"
          fill={active ? "#0f3d2f" : "#f8f6ef"}
          stroke="#c6a45a"
          strokeWidth="1.6"
        />
      </svg>
      <span className={`relative text-[0.8rem] font-semibold tabular-nums ${active ? "text-[#efd79b]" : "text-[#7a5b1f]"}`}>
        {number}
      </span>
    </span>
  );
}

function RevelationBadge({ revelation }: { revelation: SurahRevelation }) {
  return (
    <span className="inline-flex items-center justify-center rounded-full border border-[#d8bd84] bg-[#fbf3df] px-300 py-50 text-caption-4 font-medium text-[#7a5b1f]">
      {revelation}
    </span>
  );
}

function ArrowCircle() {
  return (
    <span
      aria-hidden="true"
      className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full border border-[#d8bd84] bg-[#fdfaf2] text-[#9a762f] transition-colors duration-300 ease-brand group-hover:border-[#b78f43] group-hover:bg-[#f6e8c8]"
    >
      <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h15" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function ListToggleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function GridToggleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function QuranSurahBrowser({ surahs }: { surahs: readonly QuranSurahSummaryReadModel[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("surah");
  const [view, setView] = useState<ViewMode>("list");

  const rows = useMemo(() => {
    return surahs
      .map((surah) => ({ surah, metadata: getSurahDisplayMetadata(surah.number) }))
      .filter(({ surah, metadata }) => {
        const normalized = query.trim().toLocaleLowerCase();
        if (!normalized) return true;
        const haystack = `${surah.number} ${surah.nameArabic} ${metadata?.englishName ?? ""} ${metadata?.meaning ?? ""}`.toLocaleLowerCase();
        return haystack.includes(normalized);
      })
      .sort((a, b) => {
        if (sort === "alphabetical") {
          return (a.metadata?.englishName ?? a.surah.nameArabic).localeCompare(b.metadata?.englishName ?? b.surah.nameArabic);
        }
        if (sort === "revelation") {
          return (a.metadata?.revelation ?? "Makki").localeCompare(b.metadata?.revelation ?? "Makki") || a.surah.number - b.surah.number;
        }
        return a.surah.number - b.surah.number;
      });
  }, [query, sort, surahs]);

  return (
    <section
      id="browse-quran"
      aria-labelledby="browse-quran-heading"
      className="scroll-mt-900 rounded-2xl border border-[#e6d7bb] bg-[#fffdf7] p-300 shadow-card sm:p-400"
    >
      <div className="flex flex-wrap items-center justify-between gap-200">
        <div>
          <h2 id="browse-quran-heading" className="font-editorial text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-[#102d26]">
            Browse the Quran
          </h2>
          <span aria-hidden="true" className="mt-100 block h-25 w-16 rounded-full bg-brand-gold" />
        </div>
        <span className="inline-flex items-center gap-100 rounded-full border border-[#d8bd84] bg-[#fbf3df] px-300 py-100 text-caption-3 font-semibold text-[#5b4213]">
          <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 6.5c-2-1.9-4.8-2.2-8-.8v12.6c3.2-1.4 6-1.1 8 .8 2-1.9 4.8-2.2 8-.8V5.7c-3.2-1.4-6-1.1-8 .8Z" />
            <path d="M12 6.5v12.6" />
          </svg>
          {rows.length} Surahs
        </span>
      </div>

      <div className="mt-200 flex flex-col gap-200 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="quran-surah-search" className="sr-only">
            Search the surah directory
          </label>
          <span className="pointer-events-none absolute inset-y-0 left-300 flex items-center text-[#7a847b]">
            <SearchIcon />
          </span>
          <input
            id="quran-surah-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Surah by name or number..."
            aria-controls="quran-surah-list"
            className="w-full rounded-lg border border-[#e6ddca] bg-[#fcfaf4] py-200 pl-800 pr-300 text-body-5 text-[#102d26] shadow-sm placeholder:text-[#8b938b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
          />
        </div>

        <div className="flex items-center gap-200">
          <label htmlFor="quran-surah-sort" className="sr-only">
            Sort surahs
          </label>
          <select
            id="quran-surah-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortMode)}
            className="interactive rounded-lg border border-[#e6ddca] bg-[#fcfaf4] px-300 py-200 text-body-6 text-[#102d26] shadow-sm hover:border-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
          >
            <option value="surah">Sort by Surah order</option>
            <option value="alphabetical">Sort by name</option>
            <option value="revelation">Sort by revelation</option>
          </select>

          <div className="flex items-center gap-100 rounded-lg border border-[#e6ddca] bg-[#fcfaf4] p-50">
            <button
              type="button"
              aria-pressed={view === "list"}
              aria-label="List view"
              onClick={() => setView("list")}
              className={`interactive flex h-500 w-500 items-center justify-center rounded-md ${
                view === "list" ? "bg-brand-primary text-[#f5efe0]" : "text-[#7a847b] hover:bg-[#eef3ee]"
              }`}
            >
              <ListToggleIcon />
            </button>
            <button
              type="button"
              aria-pressed={view === "grid"}
              aria-label="Grid view"
              onClick={() => setView("grid")}
              className={`interactive flex h-500 w-500 items-center justify-center rounded-md ${
                view === "grid" ? "bg-brand-primary text-[#f5efe0]" : "text-[#7a847b] hover:bg-[#eef3ee]"
              }`}
            >
              <GridToggleIcon />
            </button>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {rows.length} {rows.length === 1 ? "surah" : "surahs"} shown
      </p>

      {rows.length === 0 ? (
        <div className="mt-400">
          <StatePanel
            variant="empty"
            title="No surahs match this search"
            description="Try an Arabic surah name, an English name, a meaning, or a number between 1 and 114."
          />
        </div>
      ) : (
        <ul
          id="quran-surah-list"
          className={
            view === "list"
              ? "mt-300 grid gap-200"
              : "mt-300 grid gap-200 sm:grid-cols-2 xl:grid-cols-3"
          }
        >
          {rows.map(({ surah, metadata }, index) => {
            const active = index === 0;
            const href = quranSurahPath({ number: surah.number, slug: surah.slug });
            return (
              <li key={surah.number} className="min-w-0">
                {view === "list" ? (
                  <Link
                    href={href}
                    data-quran-surah={surah.number}
                    className={`interactive group grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-300 rounded-xl border px-300 py-100 sm:grid-cols-[auto_minmax(0,1.4fr)_auto_auto_minmax(0,1fr)_auto] sm:px-400 ${
                      active
                        ? "border-[#9dbfa8] bg-[#eef5ee]"
                        : "border-[#efe6d3] bg-[#fffdf7] hover:border-[#c9ad75] hover:bg-[#fcf8f1]"
                    }`}
                  >
                    <Seal number={surah.number} active={active} />
                    <span className="min-w-0">
                      <span className="block truncate font-editorial text-[1.15rem] leading-tight text-[#102d26] sm:text-[1.25rem]">
                        {metadata?.englishName ?? surah.nameArabic}
                      </span>
                      <span className="mt-25 block truncate text-caption-4 text-[#5f675f]">
                        {metadata?.meaning ?? ""}
                      </span>
                    </span>
                    <span className="hidden whitespace-nowrap text-center text-body-6 text-[#4f5e56] sm:block">
                      {surah.ayahCount} Ayahs
                    </span>
                    <span className="hidden sm:block">
                      {metadata ? <RevelationBadge revelation={metadata.revelation} /> : null}
                    </span>
                    <span className="min-w-0 text-right">
                      <span className="arabic-text block truncate text-[1.5rem] leading-tight text-[#102d26]" dir="rtl">
                        {surah.nameArabic}
                      </span>
                      <span className="mt-25 block text-caption-4 text-[#5f675f] sm:hidden">
                        {surah.ayahCount} Ayahs · {metadata?.revelation}
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <ArrowCircle />
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={href}
                    data-quran-surah={surah.number}
                    className={`interactive group flex h-full flex-col gap-300 rounded-xl border p-300 ${
                      active
                        ? "border-[#9dbfa8] bg-[#eef5ee]"
                        : "border-[#efe6d3] bg-[#fffdf7] hover:border-[#c9ad75] hover:bg-[#fcf8f1]"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-200">
                      <Seal number={surah.number} active={active} />
                      {metadata ? <RevelationBadge revelation={metadata.revelation} /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-editorial text-[1.35rem] leading-tight text-[#102d26]">
                        {metadata?.englishName ?? surah.nameArabic}
                      </span>
                      <span className="mt-50 block text-caption-4 text-[#5f675f]">{metadata?.meaning ?? ""}</span>
                    </span>
                    <span className="flex items-end justify-between gap-200">
                      <span className="arabic-text text-[1.5rem] leading-tight text-[#102d26]" dir="rtl">
                        {surah.nameArabic}
                      </span>
                      <span className="text-caption-4 text-[#5f675f]">{surah.ayahCount} Ayahs</span>
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { QuranSurahSummaryReadModel } from "@/modules/quran/read-models";
import { quranSurahPath } from "@/modules/quran/routes";

export function QuranSurahSelector({
  surahs,
  currentNumber,
}: {
  surahs: readonly QuranSurahSummaryReadModel[];
  currentNumber: number;
}) {
  const router = useRouter();
  const selectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    selectRef.current?.setAttribute("data-reader-hydrated", "true");
  }, []);

  return (
    <div className="flex flex-col gap-100 sm:flex-row sm:items-center">
      <label htmlFor="quran-surah-selector" className="text-caption-3 uppercase tracking-[0.14em] text-brand-muted">
        Jump to surah
      </label>
      <select
        ref={selectRef}
        id="quran-surah-selector"
        aria-label="Jump to surah"
        value={currentNumber}
        onChange={(event) => {
          const number = Number(event.target.value);
          const surah = surahs.find((candidate) => candidate.number === number);
          if (surah) {
            router.push(quranSurahPath({ number: surah.number, slug: surah.slug }));
          }
        }}
        className="interactive min-w-[220px] rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-body-5 text-brand-forest shadow-card hover:border-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
      >
        {surahs.map((surah) => (
          <option key={surah.number} value={surah.number}>
            {surah.number}. {surah.nameArabic}
          </option>
        ))}
      </select>
    </div>
  );
}

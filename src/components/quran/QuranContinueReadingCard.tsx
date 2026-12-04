"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { QuranBookmarkButton } from "@/components/quran/QuranBookmarkButton";
import type { QuranSurahSummaryReadModel } from "@/modules/quran/read-models";
import { quranAyahPath, quranSurahPath } from "@/modules/quran/routes";
import { getSurahDisplayMetadata } from "@/modules/quran/surah-metadata";
import {
  QURAN_PROGRESS_EVENT,
  parseQuranProgress,
  readQuranProgressSnapshot,
} from "@/modules/quran/preferences";

function subscribeToProgress(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(QURAN_PROGRESS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(QURAN_PROGRESS_EVENT, onStoreChange);
  };
}

function readProgressSnapshot(): string {
  return readQuranProgressSnapshot();
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-200 w-200" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function QuranContinueReadingCard({ surahs }: { surahs: readonly QuranSurahSummaryReadModel[] }) {
  const snapshot = useSyncExternalStore(subscribeToProgress, readProgressSnapshot, () => "");
  const progress = parseQuranProgress(snapshot);
  const firstSurah = surahs[0];
  const surah = progress ? surahs.find((candidate) => candidate.number === progress.surahNumber) : firstSurah;

  if (!surah) {
    return null;
  }

  const metadata = getSurahDisplayMetadata(surah.number);
  const displayName = metadata?.englishName ?? surah.name;
  const hasProgress = Boolean(progress);
  const ayahNumber = progress?.ayahNumber ?? 1;
  const percent = hasProgress ? Math.min(100, Math.round((ayahNumber / surah.ayahCount) * 100)) : 0;
  const href = hasProgress
    ? quranAyahPath({ surah: { number: surah.number, slug: surah.slug }, ayahNumber })
    : quranSurahPath({ number: surah.number, slug: surah.slug });

  return (
    <section
      aria-label="Continue reading"
      data-quran-progress
      className="relative overflow-hidden rounded-2xl border border-[#e6d7bb] bg-[#fffdf7] p-300 shadow-card"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url(/images/home/hero-lattice.svg)] bg-left-top bg-cover opacity-[0.05]"
      />
      <div className="pointer-events-none absolute -right-200 -top-200 h-[240px] w-[240px] rounded-full bg-brand-gold/10 blur-2xl" />

      <div className="relative grid items-center gap-400 md:grid-cols-[110px_minmax(0,1fr)_auto] md:gap-500">
        <div className="relative mx-auto w-[110px] max-w-full md:mx-0">
          <div className="quran-arch-mask relative aspect-[4/5] overflow-hidden bg-brand-forest">
            <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_10%,#f3d79b_0%,#c9a15c_42%,#123c32_100%)]" />
            <img
              src="/images/home/hero-makkah.svg"
              alt=""
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[72%] w-full object-cover object-bottom opacity-90"
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 border border-brand-gold/30 mix-blend-screen" />
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-caption-3 uppercase tracking-[0.22em] text-[#7a5b1f]">Continue reading</p>
          <h2 className="mt-100 font-editorial text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05] text-[#102d26]">
            {hasProgress ? displayName : "Begin your reading"}
          </h2>
          <p className="mt-50 text-[0.95rem] text-[#4f5e56]">
            {hasProgress ? (
              <>
                Surah {surah.number} · Ayah {ayahNumber} · {metadata?.meaning ?? `${surah.ayahCount} Ayahs`}
              </>
            ) : (
              <>
                {displayName} · {surah.ayahCount} Ayahs
              </>
            )}
          </p>

          <div className="mt-200">
            <progress className="quran-progress" value={percent} max={100} aria-label="Reading progress" />
            <div className="mt-75 flex items-center justify-between text-caption-4 text-[#5f675f]">
              <span>Reading progress</span>
              <span className="tabular-nums">{hasProgress ? `${percent}%` : "Not started"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-400 md:justify-end md:gap-500 md:border-l md:border-[#e6d7bb] md:pl-500">
          <p className="arabic-text text-right text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.4] text-[#102d26]" dir="rtl">
            {surah.nameArabic}
          </p>
          <Link
            href={href}
            className="interactive inline-flex shrink-0 items-center gap-100 rounded-xl bg-[#c6a45a] px-300 py-200 text-button-sm font-semibold text-[#12271f] shadow-card hover:bg-[#b9913f] hover:shadow-floating"
          >
            {hasProgress ? "Continue reading" : "Start reading"}
            <ArrowIcon />
          </Link>
        </div>
      </div>

      <div className="absolute right-300 top-300 z-10">
        <QuranBookmarkButton
          target={{ kind: "SURAH", surahNumber: surah.number }}
          variant="secondary"
          iconOnly
        />
      </div>
    </section>
  );
}

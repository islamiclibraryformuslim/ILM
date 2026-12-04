"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ActionLink } from "@/components/ui/ActionLink";
import { IlmArchitecture } from "@/components/visual/IlmArchitecture";
import type { QuranSurahSummaryReadModel } from "@/modules/quran/read-models";
import { quranAyahPath, quranSurahPath } from "@/modules/quran/routes";
import {
  QURAN_PROGRESS_EVENT,
  QURAN_PROGRESS_KEY,
  parseQuranProgress,
  readQuranProgressSnapshot,
  serializeQuranProgress,
  type QuranProgress,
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

export function QuranProgressTracker({ surahNumber, ayahNumber }: QuranProgress) {
  useEffect(() => {
    try {
      localStorage.setItem(QURAN_PROGRESS_KEY, serializeQuranProgress({ surahNumber, ayahNumber }));
      window.dispatchEvent(new Event(QURAN_PROGRESS_EVENT));
    } catch {
      return;
    }
  }, [surahNumber, ayahNumber]);

  return null;
}

export function QuranContinueReading({ surahs }: { surahs: readonly QuranSurahSummaryReadModel[] }) {
  const progressSnapshot = useSyncExternalStore(subscribeToProgress, readProgressSnapshot, () => "");
  const progress = parseQuranProgress(progressSnapshot);
  const surah = progress ? surahs.find((candidate) => candidate.number === progress.surahNumber) : undefined;

  return (
    <section
      aria-label="Reading progress"
      data-quran-progress
      data-brand-surface="dark"
      className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-brand-gold/25 bg-brand-surface/10 p-200 shadow-card backdrop-blur-sm sm:p-300"
    >
      <IlmArchitecture
        variant="card"
        className="pointer-events-none absolute -right-300 -top-300 h-800 w-800 text-brand-gold/15"
      />
      <div className="relative z-10">
        <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Continue reading</p>
        {surah && progress ? (
          <>
            <p className="mt-200 text-title-3 text-brand-surface">
              Surah {surah.number} · Ayah {progress.ayahNumber}
            </p>
            <p className="arabic-text mt-100 text-right text-body-3 text-brand-surface/70" dir="rtl">
              {surah.nameArabic}
            </p>
            <div className="mt-300 flex flex-wrap gap-200">
              <ActionLink
                href={quranAyahPath({ surah: { number: surah.number, slug: surah.slug }, ayahNumber: progress.ayahNumber })}
                variant="gold"
                size="sm"
              >
                Resume here
              </ActionLink>
              <ActionLink href={quranSurahPath({ number: surah.number, slug: surah.slug })} variant="onDark" size="sm">
                Open surah
              </ActionLink>
            </div>
          </>
        ) : (
          <>
            <p className="mt-200 text-title-3 text-brand-surface">Begin wherever you like</p>
            <p className="mt-100 text-body-6 text-brand-surface/70">
              Your last opened ayah will appear here on this device.
            </p>
            {surahs[0] ? (
              <div className="mt-300">
                <ActionLink
                  href={quranSurahPath({ number: surahs[0].number, slug: surahs[0].slug })}
                  variant="onDark"
                  size="sm"
                >
                  Start with Surah 1
                </ActionLink>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

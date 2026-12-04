import { ActionLink } from "@/components/ui/ActionLink";
import { Badge } from "@/components/ui/Badge";
import type { BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { QuranBookmarkButton } from "@/components/quran/QuranBookmarkButton";
import { QuranNavigationSelector } from "@/components/quran/QuranNavigationSelector";
import { QuranProgressTracker } from "@/components/quran/QuranProgress";
import { QuranProvenance } from "@/components/quran/QuranProvenance";
import type { QuranNavigationIndexReadModel } from "@/modules/quran/navigation";
import type {
  QuranAyahReadModel,
  QuranProvenanceReadModel,
  QuranSurahSummaryReadModel,
} from "@/modules/quran/read-models";
import { quranAyahPath, quranHubPath, quranSurahPath } from "@/modules/quran/routes";

function ReaderSurahNavigation({
  previousSurah,
  nextSurah,
}: {
  previousSurah?: QuranSurahSummaryReadModel;
  nextSurah?: QuranSurahSummaryReadModel;
}) {
  return (
    <nav aria-label="Surah navigation" className="flex flex-wrap items-center gap-200">
      {previousSurah ? (
        <ActionLink
          href={quranSurahPath({ number: previousSurah.number, slug: previousSurah.slug })}
          variant="secondary"
          size="sm"
        >
          Previous surah
        </ActionLink>
      ) : (
        <Badge tone="neutral">First surah</Badge>
      )}
      {nextSurah ? (
        <ActionLink
          href={quranSurahPath({ number: nextSurah.number, slug: nextSurah.slug })}
          variant="secondary"
          size="sm"
        >
          Next surah
        </ActionLink>
      ) : (
        <Badge tone="neutral">Last surah</Badge>
      )}
    </nav>
  );
}

export function QuranReader({
  surah,
  surahs,
  ayahs,
  provenance,
  navigation,
  navigationError = null,
  breadcrumbs,
  selectedAyahNumber,
  previousAyahNumber,
  nextAyahNumber,
}: {
  surah: QuranSurahSummaryReadModel;
  surahs: readonly QuranSurahSummaryReadModel[];
  ayahs: readonly QuranAyahReadModel[];
  provenance: QuranProvenanceReadModel;
  navigation: QuranNavigationIndexReadModel | null;
  navigationError?: string | null;
  breadcrumbs: BreadcrumbItem[];
  selectedAyahNumber?: number;
  previousAyahNumber?: number | null;
  nextAyahNumber?: number | null;
}) {
  const isAyahView = selectedAyahNumber !== undefined;
  const surahPath = quranSurahPath({ number: surah.number, slug: surah.slug });
  const previousSurah = surahs.find((candidate) => candidate.number === surah.number - 1);
  const nextSurah = surahs.find((candidate) => candidate.number === surah.number + 1);
  const description = isAyahView
    ? `Ayah ${selectedAyahNumber} of ${surah.ayahCount}. ${surah.englishName ?? "No English surah name is present in the validated dataset."}`
    : `${surah.ayahCount} ayahs. ${surah.englishName ?? "No English surah name is present in the validated dataset."}`;

  return (
    <>
      <PageHero
        compact
        eyebrow="Quran reader"
        title={surah.nameArabic}
        titleClassName="arabic-text"
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            <ActionLink href={quranHubPath()} variant="onDark" size="md">
              All surahs
            </ActionLink>
            {isAyahView ? (
              <ActionLink href={surahPath} variant="onDark" size="md">
                Read full surah
              </ActionLink>
            ) : (
              <QuranBookmarkButton
                target={{ kind: "SURAH", surahNumber: surah.number }}
                variant="onDark"
              />
            )}
          </>
        }
        aside={
          <Card tone="dark" aria-label="Surah details">
            <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Surah details</p>
            <dl className="mt-200 grid grid-cols-2 gap-200">
              <div>
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Number</dt>
                <dd className="mt-50 text-title-2 text-brand-surface">{surah.number}</dd>
              </div>
              <div>
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Ayahs</dt>
                <dd className="mt-50 text-title-2 text-brand-surface">{surah.ayahCount}</dd>
              </div>
              <div>
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Global range</dt>
                <dd className="mt-50 text-caption-2 text-brand-surface">
                  {surah.globalStart}–{surah.globalEnd}
                </dd>
              </div>
              <div>
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Text</dt>
                <dd className="mt-50 text-caption-2 text-brand-gold">Uthmani</dd>
              </div>
            </dl>
            <p className="mt-300 border-t border-brand-surface/15 pt-200 text-caption-4 text-brand-surface/60">
              English name: {surah.englishName ?? "unavailable in validated metadata"}
            </p>
          </Card>
        }
      />

      <QuranProgressTracker surahNumber={surah.number} ayahNumber={selectedAyahNumber ?? 1} />

      <section aria-label="Quran reader" data-quran-content className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div className="grid gap-500 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0">
              <div className="mb-400">
                <QuranNavigationSelector
                  surahs={surahs}
                  navigation={navigation}
                  navigationError={navigationError}
                  currentPosition={
                    selectedAyahNumber === undefined
                      ? { kind: "SURAH", surahNumber: surah.number }
                      : { kind: "AYAH", surahNumber: surah.number, ayahNumber: selectedAyahNumber }
                  }
                />
                <div className="mt-300">
                  <ReaderSurahNavigation previousSurah={previousSurah} nextSurah={nextSurah} />
                </div>
              </div>

              {isAyahView ? (
                <nav aria-label="Ayah navigation" className="mb-300 flex flex-wrap gap-200">
                  {previousAyahNumber ? (
                    <ActionLink
                      href={quranAyahPath({
                        surah: { number: surah.number, slug: surah.slug },
                        ayahNumber: previousAyahNumber,
                      })}
                      variant="ghost"
                      size="sm"
                    >
                      Previous ayah
                    </ActionLink>
                  ) : null}
                  {nextAyahNumber ? (
                    <ActionLink
                      href={quranAyahPath({
                        surah: { number: surah.number, slug: surah.slug },
                        ayahNumber: nextAyahNumber,
                      })}
                      variant="ghost"
                      size="sm"
                    >
                      Next ayah
                    </ActionLink>
                  ) : null}
                </nav>
              ) : null}

              <div
                dir="rtl"
                data-quran-ayah-list
                className="arabic-text space-y-200 rounded-3xl border border-brand-line bg-brand-surface p-300 shadow-card sm:p-500"
              >
                {ayahs.map((ayah) => (
                  <article
                    key={ayah.reference.ayahNumber}
                    dir="rtl"
                    aria-label={`Ayah ${ayah.reference.ayahNumber}`}
                    data-quran-ayah={ayah.reference.ayahNumber}
                    className="rounded-2xl border border-brand-line/70 bg-brand-surface p-300 sm:p-400"
                  >
                    {ayah.bismillahText ? (
                      <p
                        dir="rtl"
                        data-quran-bismillah
                        className="arabic-text mb-200 text-center text-[clamp(1.5rem,2.8vw,2.25rem)] leading-[2.1] text-brand-gold-accessible"
                      >
                        {ayah.bismillahText}
                      </p>
                    ) : null}
                    <div dir="rtl" className="flex items-start gap-300">
                      <p className="arabic-text flex-1 text-right text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[2.2] tracking-[0.01em] text-brand-forest">
                        {ayah.arabicText}
                      </p>
                      <span
                        aria-label={`Ayah ${ayah.reference.ayahNumber}`}
                        className="mt-100 inline-flex shrink-0 items-center justify-center rounded-full border border-brand-gold-accessible/45 bg-brand-ivory px-200 py-50 text-caption-2 text-brand-gold-accessible"
                      >
                        {ayah.reference.ayahNumber}
                      </span>
                    </div>
                    <div
                      dir="ltr"
                      className="mt-200 flex flex-wrap items-center justify-between gap-100 border-t border-brand-line/70 pt-200"
                    >
                      <p className="text-caption-4 text-brand-muted">Global ayah {ayah.globalAyahNumber}</p>
                      <div className="flex flex-wrap gap-100">
                        {!isAyahView ? (
                          <ActionLink
                            href={quranAyahPath({
                              surah: { number: surah.number, slug: surah.slug },
                              ayahNumber: ayah.reference.ayahNumber,
                            })}
                            variant="ghost"
                            size="sm"
                          >
                            Open ayah
                          </ActionLink>
                        ) : null}
                        <QuranBookmarkButton
                          target={{
                            kind: "AYAH",
                            surahNumber: surah.number,
                            ayahNumber: ayah.reference.ayahNumber,
                          }}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-400">
                <ReaderSurahNavigation previousSurah={previousSurah} nextSurah={nextSurah} />
              </div>
            </div>

            <aside aria-label="Reader notes" className="space-y-300">
              <Card>
                <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold-accessible">Reading notes</p>
                <p className="mt-200 text-body-6 text-brand-muted">
                  Arabic text is copied verbatim from the validated Uthmani dataset. A Bismillah line appears only where
                  the dataset provides a separate field; Surah 1 and Surah 9 remain exactly as sourced.
                </p>
              </Card>
              <QuranProvenance provenance={provenance} />
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

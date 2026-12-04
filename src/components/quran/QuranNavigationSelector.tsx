"use client";

import { useMemo, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";
import type {
  QuranMushafPageNavigationEntryReadModel,
  QuranJuzNavigationEntryReadModel,
  QuranNavigationIndexReadModel,
} from "@/modules/quran/navigation";
import type { QuranSurahSummaryReadModel } from "@/modules/quran/read-models";
import { createSurahSlug } from "@/modules/quran/slugs";
import { quranAyahPath, quranSurahPath } from "@/modules/quran/routes";
import { PAGE_NUMBER_MAX } from "@/modules/quran/types";
import type { AyahReference } from "@/modules/quran/validators";

const navigationModes = [
  { id: "surah", label: "Surah", hint: "Browse chapters" },
  { id: "verse", label: "Verse", hint: "Go to an ayah" },
  { id: "juz", label: "Juz", hint: "30 divisions" },
  { id: "page", label: "Page", hint: "604 pages" },
] as const;

type NavigationMode = (typeof navigationModes)[number]["id"];

type CurrentPosition =
  | { readonly kind: "SURAH"; readonly surahNumber: number }
  | { readonly kind: "AYAH"; readonly surahNumber: number; readonly ayahNumber: number };

const panelClassName = "max-h-[22rem] overflow-y-auto overscroll-contain rounded-2xl border border-brand-line bg-brand-surface p-100 shadow-card sm:p-200";
const directoryClassName = "mt-100 grid gap-100 sm:grid-cols-2 xl:grid-cols-3";

function surahMatches(surah: QuranSurahSummaryReadModel, query: string): boolean {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) {
    return true;
  }
  return `${surah.number} ${surah.nameArabic} ${surah.englishName ?? ""}`.toLocaleLowerCase().includes(normalized);
}

function referenceLabel(reference: AyahReference | null): string {
  if (!reference) {
    return "Starting ayah unavailable";
  }
  return `Surah ${reference.surahNumber} · Ayah ${reference.ayahNumber}`;
}

function referenceHref(reference: AyahReference | null): string | null {
  if (!reference) {
    return null;
  }
  return quranAyahPath({
    surah: { number: reference.surahNumber, slug: createSurahSlug(reference.surahNumber) },
    ayahNumber: reference.ayahNumber,
  });
}

function SurahPanel({
  surahs,
  placement,
  onNavigate,
}: {
  surahs: readonly QuranSurahSummaryReadModel[];
  placement: "hub" | "reader";
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => surahs.filter((surah) => surahMatches(surah, query)), [query, surahs]);
  const isHub = placement === "hub";

  return (
    <div className="min-w-0">
      {isHub ? (
        <div className="flex flex-wrap items-end justify-between gap-100">
          <div className="min-w-0">
            <h3 className="text-title-2 text-brand-forest">Surah directory</h3>
            <p className="mt-50 text-caption-4 text-brand-muted">Browse all surahs in validated Arabic text.</p>
          </div>
        </div>
      ) : null}
      <label
        htmlFor="quran-nav-surah-search"
        className={`text-caption-3 uppercase tracking-[0.14em] text-brand-muted ${isHub ? "mt-300 block" : ""}`}
      >
        Search by name or number
      </label>
      <input
        id="quran-nav-surah-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Arabic name, English name, or number"
        aria-controls="quran-nav-surah-list"
        className="mt-100 w-full rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-body-5 text-brand-forest shadow-card placeholder:text-brand-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
      />
      <p aria-live="polite" className="mt-200 text-caption-4 text-brand-muted">
        {filtered.length} {filtered.length === 1 ? "surah" : "surahs"} available
      </p>

      {filtered.length > 0 ? (
        <ul id="quran-nav-surah-list" className={isHub ? directoryClassName : `mt-100 space-y-100 ${panelClassName}`}>
          {filtered.map((surah) => {
            const href = quranSurahPath({ number: surah.number, slug: surah.slug });
            return (
              <li key={surah.number} className="min-w-0">
                <Link
                  href={href}
                  data-quran-surah={isHub ? undefined : surah.number}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(href);
                  }}
                  className={
                    isHub
                      ? "interactive grid min-w-0 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-200 rounded-xl border border-brand-line bg-brand-ivory/60 px-200 py-100 hover:border-brand-primary hover:shadow-card"
                      : "interactive flex min-w-0 items-center gap-200 rounded-xl border border-brand-line bg-brand-ivory/60 p-200 hover:border-brand-primary hover:shadow-card"
                  }
                >
                  <span
                    className={
                      isHub
                        ? "inline-flex h-400 w-400 shrink-0 items-center justify-center rounded-full border border-brand-gold-accessible/45 bg-brand-ivory text-caption-3 text-brand-gold-accessible"
                        : "inline-flex h-500 w-500 shrink-0 items-center justify-center rounded-full border border-brand-gold-accessible/45 bg-brand-ivory text-caption-2 text-brand-gold-accessible"
                    }
                  >
                    {surah.number}
                  </span>
                  <span className="min-w-0">
                    <span className="arabic-text block truncate text-right text-title-4 text-brand-forest" dir="rtl">
                      {surah.nameArabic}
                    </span>
                    {isHub ? null : (
                      <span className="mt-50 block truncate text-caption-4 text-brand-muted">
                        {surah.ayahCount} ayahs · {surah.englishName ?? "English name unavailable"}
                      </span>
                    )}
                  </span>
                  {isHub ? (
                    <span className="shrink-0 text-caption-4 text-brand-muted">{surah.ayahCount} ayahs</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div id="quran-nav-surah-list" className="mt-100">
          <StatePanel
            variant="empty"
            title="No surahs match this search"
            description="Try an Arabic surah name, an available English name, or a number between 1 and 114."
          />
        </div>
      )}
    </div>
  );
}

function VersePanel({
  surahs,
  initialSurahNumber,
  initialAyahNumber,
  onNavigate,
}: {
  surahs: readonly QuranSurahSummaryReadModel[];
  initialSurahNumber: number;
  initialAyahNumber?: number;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(initialSurahNumber);
  const [ayahValue, setAyahValue] = useState(initialAyahNumber ? String(initialAyahNumber) : "");
  const [validationError, setValidationError] = useState<string | null>(null);
  const selectedSurah = surahs.find((surah) => surah.number === selectedSurahNumber) ?? surahs[0];
  const filtered = useMemo(() => surahs.filter((surah) => surahMatches(surah, query)), [query, surahs]);
  const ayahOptions = selectedSurah
    ? Array.from({ length: selectedSurah.ayahCount }, (_, index) => index + 1)
    : [];

  function chooseSurah(number: number) {
    setSelectedSurahNumber(number);
    setAyahValue("");
    setValidationError(null);
  }

  function submitVerse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSurah) {
      setValidationError("Select a surah before choosing an ayah.");
      return;
    }

    const normalized = ayahValue.trim();
    const parsed = /^[1-9][0-9]*$/.test(normalized) ? Number(normalized) : Number.NaN;
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > selectedSurah.ayahCount) {
      setValidationError(`Enter an ayah number between 1 and ${selectedSurah.ayahCount}.`);
      return;
    }

    setValidationError(null);
    onNavigate(
      quranAyahPath({
        surah: { number: selectedSurah.number, slug: selectedSurah.slug },
        ayahNumber: parsed,
      }),
    );
  }

  if (!selectedSurah) {
    return (
      <StatePanel
        variant="error"
        title="Verse navigation is unavailable"
        description="No surah records are available for ayah selection."
      />
    );
  }

  return (
    <div className="min-w-0">
      <form
        onSubmit={submitVerse}
        data-quran-verse-form
        noValidate
        className="rounded-2xl border border-brand-line bg-brand-ivory/60 p-300 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-100">
          <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-gold-accessible">Selected surah</p>
          <p className="arabic-text text-title-4 text-brand-forest" dir="rtl">
            {selectedSurah.nameArabic}
          </p>
        </div>
        <div className="mt-200 grid gap-200 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <label htmlFor="quran-verse-ayah" className="text-caption-3 uppercase tracking-[0.14em] text-brand-muted">
              Ayah number
            </label>
            <input
              id="quran-verse-ayah"
              type="number"
              inputMode="numeric"
              min={1}
              max={selectedSurah.ayahCount}
              value={ayahValue}
              list="quran-verse-ayah-options"
              onChange={(event) => {
                setAyahValue(event.target.value);
                setValidationError(null);
              }}
              aria-invalid={validationError ? true : undefined}
              aria-describedby={`quran-verse-range${validationError ? " quran-verse-validation" : ""}`}
              placeholder={`1–${selectedSurah.ayahCount}`}
              className="mt-100 w-full rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-body-5 text-brand-forest shadow-card placeholder:text-brand-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
            />
            <datalist id="quran-verse-ayah-options">
              {ayahOptions.map((ayahNumber) => (
                <option key={ayahNumber} value={ayahNumber} />
              ))}
            </datalist>
            <p id="quran-verse-range" className="mt-100 text-caption-4 text-brand-muted">
              Valid ayahs in this surah: 1–{selectedSurah.ayahCount}.
            </p>
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Go to verse
          </Button>
        </div>
        {validationError ? (
          <p id="quran-verse-validation" role="alert" className="mt-200 text-caption-3 text-state-error">
            {validationError}
          </p>
        ) : null}
      </form>

      <label htmlFor="quran-verse-surah-search" className="mt-400 block text-caption-3 uppercase tracking-[0.14em] text-brand-muted">
        Search surahs
      </label>
      <input
        id="quran-verse-surah-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Find a surah, then choose an ayah"
        aria-controls="quran-verse-surah-list"
        className="mt-100 w-full rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-body-5 text-brand-forest shadow-card placeholder:text-brand-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
      />
      {filtered.length > 0 ? (
        <ul id="quran-verse-surah-list" className={`mt-100 space-y-100 ${panelClassName}`}>
          {filtered.map((surah) => (
            <li key={surah.number} className="min-w-0">
              <button
                type="button"
                data-quran-verse-surah={surah.number}
                aria-pressed={surah.number === selectedSurah.number}
                onClick={() => chooseSurah(surah.number)}
                className={`interactive flex w-full min-w-0 items-center gap-200 rounded-xl border p-200 text-left hover:border-brand-primary hover:shadow-card ${
                  surah.number === selectedSurah.number
                    ? "border-brand-primary bg-state-active"
                    : "border-brand-line bg-brand-surface"
                }`}
              >
                <span className="inline-flex h-500 w-500 shrink-0 items-center justify-center rounded-full border border-brand-gold-accessible/45 bg-brand-ivory text-caption-2 text-brand-gold-accessible">
                  {surah.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="arabic-text block truncate text-right text-title-4 text-brand-forest" dir="rtl">
                    {surah.nameArabic}
                  </span>
                  <span className="mt-50 block truncate text-caption-4 text-brand-muted">
                    {surah.ayahCount} ayahs
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div id="quran-verse-surah-list" className="mt-100">
          <StatePanel
            variant="empty"
            title="No surahs match this search"
            description="Try another surah number or Arabic name."
          />
        </div>
      )}
    </div>
  );
}

function StructuralPanel<T extends QuranJuzNavigationEntryReadModel | QuranMushafPageNavigationEntryReadModel>({
  kind,
  entries,
  status,
  unavailableReason,
  error,
  searchLabel,
  searchPlaceholder,
  listId,
  onNavigate,
}: {
  kind: "juz" | "page";
  entries: readonly T[];
  status: "AVAILABLE" | "UNAVAILABLE" | null;
  unavailableReason: string | null;
  error: string | null;
  searchLabel: string;
  searchPlaceholder: string;
  listId: string;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim();
    if (!normalized) {
      return entries;
    }
    return entries.filter((entry) => String(entry.number).includes(normalized));
  }, [entries, query]);

  if (error) {
    return (
      <StatePanel
        variant="error"
        title={`${kind === "juz" ? "Juz" : "Page"} navigation data could not be loaded`}
        description={error}
      />
    );
  }

  return (
    <div className="min-w-0">
      <label htmlFor={`quran-nav-${kind}-search`} className="text-caption-3 uppercase tracking-[0.14em] text-brand-muted">
        {searchLabel}
      </label>
      <input
        id={`quran-nav-${kind}-search`}
        type="search"
        inputMode="numeric"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={searchPlaceholder}
        aria-controls={listId}
        className="mt-100 w-full rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-body-5 text-brand-forest shadow-card placeholder:text-brand-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
      />

      {status === "UNAVAILABLE" ? (
        <p
          role="status"
          data-quran-structural-unavailable={kind}
          className="mt-200 rounded-xl border border-brand-gold-accessible/30 bg-brand-ivory/70 p-200 text-caption-4 text-brand-muted"
        >
          {unavailableReason ?? "Verified boundary data is not available."} Entries are shown without destinations.
        </p>
      ) : null}

      <p aria-live="polite" className="mt-200 text-caption-4 text-brand-muted">
        {filtered.length} {kind === "juz" ? "juz" : "pages"} shown
      </p>

      {filtered.length > 0 ? (
        <ul id={listId} className={`mt-100 space-y-100 ${panelClassName}`}>
          {filtered.map((entry) => {
            const href = referenceHref(entry.start);
            const isUnavailable = !entry.available || !href;
            const dataAttribute = kind === "juz" ? "data-quran-juz" : "data-quran-page";
            return (
              <li key={entry.number} className="min-w-0">
                <div
                  {...{ [dataAttribute]: entry.number }}
                  data-quran-structural-available={!isUnavailable}
                  className="flex min-w-0 items-center justify-between gap-200 rounded-xl border border-brand-line bg-brand-ivory/60 p-200"
                >
                  <div className="min-w-0">
                    <p className="text-body-5 text-brand-forest">
                      {kind === "juz" ? "Juz" : "Page"} {entry.number}
                    </p>
                    <p className="mt-50 truncate text-caption-4 text-brand-muted">
                      {isUnavailable ? entry.unavailableReason ?? "Boundary unavailable" : referenceLabel(entry.start)}
                    </p>
                  </div>
                  {href && !isUnavailable ? (
                    <Link
                      href={href}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate(href);
                      }}
                      className="interactive shrink-0 rounded-md border border-brand-primary px-200 py-75 text-button-sm text-brand-primary-dark hover:bg-state-hover"
                    >
                      Open
                    </Link>
                  ) : (
                    <Badge tone="neutral">Unavailable</Badge>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div id={listId} className="mt-100">
          <StatePanel
            variant="empty"
            title={`No ${kind} entries match this search`}
            description={
              kind === "juz"
                ? "Enter a juz number between 1 and 30."
                : `Enter a page number between 1 and ${PAGE_NUMBER_MAX}.`
            }
          />
        </div>
      )}
    </div>
  );
}

export function QuranNavigationSelector({
  surahs,
  navigation,
  navigationError = null,
  currentPosition,
  placement = "reader",
}: {
  surahs: readonly QuranSurahSummaryReadModel[];
  navigation: QuranNavigationIndexReadModel | null;
  navigationError?: string | null;
  currentPosition?: CurrentPosition;
  placement?: "hub" | "reader";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<NavigationMode>(() => (currentPosition?.kind === "AYAH" ? "verse" : "surah"));
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function navigate(href: string) {
    startTransition(() => {
      router.push(href);
    });
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % navigationModes.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + navigationModes.length) % navigationModes.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = navigationModes.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setMode(navigationModes[nextIndex].id);
      requestAnimationFrame(() => tabRefs.current[nextIndex]?.focus());
    }
  }

  return (
    <section
      aria-label="Quran navigation"
      data-quran-navigation
      data-quran-navigation-mode={mode}
      aria-busy={isPending || undefined}
      className={`min-w-0 ${
        placement === "hub"
          ? "rounded-3xl border border-brand-line bg-brand-surface p-200 shadow-card sm:p-300"
          : "rounded-2xl border border-brand-line bg-brand-surface p-300 shadow-card"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-200">
        <div className="min-w-0">
          <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold-accessible">
            {placement === "hub" ? "Navigate the Quran" : "Reader navigation"}
          </p>
          <h2 className={`mt-100 text-brand-forest ${placement === "hub" ? "text-title-2" : "text-title-3"}`}>
            {placement === "hub" ? "Choose where to read" : "Move through the reader"}
          </h2>
        </div>
        {isPending ? (
          <p role="status" className="text-caption-4 text-brand-muted">
            Opening selection…
          </p>
        ) : null}
      </div>

      <div
        role="tablist"
        aria-label="Quran navigation modes"
        className={
          placement === "hub"
            ? "mt-300 grid grid-cols-4 gap-75 rounded-full border border-brand-line bg-brand-ivory p-75 sm:flex sm:w-fit sm:flex-wrap"
            : "mt-300 grid grid-cols-2 gap-100 rounded-2xl border border-brand-line bg-brand-ivory p-100 sm:flex sm:flex-wrap"
        }
      >
        {navigationModes.map((item, index) => {
          const selected = mode === item.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`quran-nav-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`quran-nav-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setMode(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              data-quran-nav-tab={item.id}
              className={`interactive min-w-0 transition-colors ${
                placement === "hub" ? "rounded-full px-75 py-75 text-center sm:px-200" : "rounded-xl px-200 py-100 text-left"
              } ${
                selected
                  ? placement === "hub"
                    ? "border-brand-primary bg-brand-primary text-brand-surface shadow-card"
                    : "border-brand-primary bg-state-active text-brand-primary-dark shadow-card"
                  : placement === "hub"
                    ? "border-transparent bg-transparent text-brand-muted hover:bg-state-hover hover:text-brand-forest"
                    : "border-brand-line bg-brand-surface text-brand-muted hover:border-brand-primary hover:text-brand-forest"
              }`}
            >
              <span className="block text-button-sm">{item.label}</span>
              <span className={`mt-50 block truncate text-caption-4 opacity-75 ${placement === "hub" ? "hidden sm:block" : ""}`}>
                {item.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div className={`min-w-0 ${placement === "hub" ? "mt-300" : "mt-400"}`}>
        <div
          id="quran-nav-panel-surah"
          role="tabpanel"
          aria-labelledby="quran-nav-tab-surah"
          tabIndex={0}
          hidden={mode !== "surah"}
          className="min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
        >
          {mode === "surah" ? <SurahPanel surahs={surahs} placement={placement} onNavigate={navigate} /> : null}
        </div>
        <div
          id="quran-nav-panel-verse"
          role="tabpanel"
          aria-labelledby="quran-nav-tab-verse"
          tabIndex={0}
          hidden={mode !== "verse"}
          className="min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
        >
          {mode === "verse" ? (
            <VersePanel
              surahs={surahs}
              initialSurahNumber={currentPosition?.surahNumber ?? surahs[0]?.number ?? 1}
              initialAyahNumber={currentPosition?.kind === "AYAH" ? currentPosition.ayahNumber : undefined}
              onNavigate={navigate}
            />
          ) : null}
        </div>
        <div
          id="quran-nav-panel-juz"
          role="tabpanel"
          aria-labelledby="quran-nav-tab-juz"
          tabIndex={0}
          hidden={mode !== "juz"}
          className="min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
        >
          {mode === "juz" ? (
            <StructuralPanel
              kind="juz"
              entries={navigation?.juz.entries ?? []}
              status={navigation?.juz.status ?? null}
              unavailableReason={navigation?.juz.entries[0]?.unavailableReason ?? null}
              error={navigationError}
              searchLabel="Search juz by number"
              searchPlaceholder="1–30"
              listId="quran-nav-juz-list"
              onNavigate={navigate}
            />
          ) : null}
        </div>
        <div
          id="quran-nav-panel-page"
          role="tabpanel"
          aria-labelledby="quran-nav-tab-page"
          tabIndex={0}
          hidden={mode !== "page"}
          className="min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-accessible"
        >
          {mode === "page" ? (
            <StructuralPanel
              kind="page"
              entries={navigation?.page.entries ?? []}
              status={navigation?.page.status ?? null}
              unavailableReason={navigation?.page.entries[0]?.unavailableReason ?? null}
              error={navigationError}
              searchLabel="Search pages by number"
              searchPlaceholder={`1–${PAGE_NUMBER_MAX}`}
              listId="quran-nav-page-list"
              onNavigate={navigate}
            />
          ) : null}
        </div>
      </div>

      <p className="mt-300 border-t border-brand-line pt-200 text-caption-4 text-brand-muted">
        Surah and ayah destinations use the validated text dataset. Juz and page destinations require approved structural metadata.
      </p>
    </section>
  );
}

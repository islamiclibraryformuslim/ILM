import Link from "next/link";
import { ActionLink } from "@/components/ui/ActionLink";
import type { BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { StatePanel } from "@/components/ui/StatePanel";
import {
  hadithCollectionPath,
  hadithReaderPath,
  hadithSearchPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";
import type {
  HadithCollectionSummaryReadModel,
  HadithEditionReadModel,
  HadithLanguageContext,
  HadithListItemReadModel,
  HadithValidationSummaryReadModel,
} from "@/modules/hadith/read-models";
import type { HadithContentLanguage } from "@/modules/hadith/validators";

export function HadithLanguageSwitcher({
  language,
  enHref,
  urHref,
}: {
  language: HadithContentLanguage;
  enHref: string;
  urHref: string;
}) {
  const options = [
    { code: "en" as const, label: "English", href: enHref },
    { code: "ur" as const, label: "Urdu", href: urHref },
  ];
  return (
    <nav aria-label="Hadith language" data-hadith-language-switcher className="flex flex-wrap gap-100">
      {options.map((option) => {
        const current = option.code === language;
        return (
          <Link
            key={option.code}
            href={option.href}
            aria-current={current ? "page" : undefined}
            data-hadith-language-option={option.code}
            className={`interactive rounded-full border px-200 py-75 text-caption-3 uppercase tracking-[0.12em] ${
              current
                ? "border-brand-primary bg-brand-primary text-brand-surface"
                : "border-brand-line bg-brand-surface text-brand-forest hover:bg-state-hover"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function HadithUnavailable({
  title,
  description,
  breadcrumbs,
  stateTitle,
  stateDescription,
}: {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  stateTitle: string;
  stateDescription: string;
}) {
  return (
    <>
      <PageHero
        compact
        eyebrow="Hadith reader"
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <ActionLink href={hadithSearchPath()} variant="onDark" size="md">
            Search narrations
          </ActionLink>
        }
        aside={
          <aside
            aria-label="Hadith reader availability"
            className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[320px] lg:justify-self-end"
          >
            <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Reader availability</p>
            <dl className="mt-200 grid grid-cols-2 gap-200">
              <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Content</dt>
                <dd className="mt-50 text-title-2 text-brand-surface">Unavailable</dd>
              </div>
              <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Route</dt>
                <dd className="mt-50 text-title-2 text-brand-gold">Unavailable</dd>
              </div>
            </dl>
            <p className="mt-300 border-t border-brand-surface/15 pt-200 text-caption-4 text-brand-surface/60">
              No narration text is displayed for this route.
            </p>
          </aside>
        }
      />

      <section aria-label="Hadith content unavailable" className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div data-hadith-route-state="unavailable">
            <StatePanel
              variant="empty"
              title={stateTitle}
              description={stateDescription}
              action={{ href: "/hadith", label: "Back to Hadith collections" }}
            />
          </div>
        </Container>
      </section>
    </>
  );
}

export function HadithStatusNotice({
  edition,
  validation,
  language,
  className = "",
}: {
  edition: HadithEditionReadModel;
  validation: HadithValidationSummaryReadModel;
  language: HadithLanguageContext;
  className?: string;
}) {
  return (
    <Card tone="dark" className={className}>
      <div data-hadith-status>
        <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Publication status</p>
        <h2 className="mt-200 text-heading-6 text-brand-surface">Staged source text, not approved for publication</h2>
        <p className="mt-200 max-w-prose text-body-6 text-brand-surface/75">
          {language.code === "en"
            ? "Narration text is preserved from the supplied English PDF batch. Translation credits, scholarly grading, licensing, and qualified review are not established."
            : "Urdu PDFs are represented as an inventory only. OCR and qualified review are required before narration text can be shown; no Urdu records were inferred."}
          {" Nothing here is presented as a verified religious ruling."}
        </p>
        <dl className="mt-300 grid gap-200 text-caption-2 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="uppercase tracking-[0.12em] text-brand-surface/55">Source</dt>
            <dd className="mt-50 text-brand-surface">{edition.sourceWebsite}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.12em] text-brand-surface/55">Records</dt>
            <dd className="mt-50 text-brand-surface">{validation.recordCount.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.12em] text-brand-surface/55">Source defects</dt>
            <dd className="mt-50 text-brand-surface">{validation.sourceDefectCount}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.12em] text-brand-surface/55">Duplicate warnings</dt>
            <dd className="mt-50 text-brand-surface">{validation.duplicateNumberUnitCount} units</dd>
          </div>
        </dl>
      </div>
    </Card>
  );
}

export function HadithCollectionGrid({
  collections,
  language,
}: {
  collections: readonly HadithCollectionSummaryReadModel[];
  language: HadithLanguageContext;
}) {
  return (
    <div className="grid gap-200 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection) => (
        <article
          key={collection.id}
          data-hadith-collection={collection.slug}
          data-hadith-language={language.code}
          dir={language.textDirection}
          className="relative overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-300 shadow-card"
        >
          <div className="flex items-start justify-between gap-200">
            <div>
              <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">{collection.unitLabel}</p>
              <h3 className="mt-100 text-heading-6 text-brand-forest">{collection.title}</h3>
            </div>
            <span className="rounded-full border border-brand-line bg-state-hover px-100 py-50 text-caption-4 uppercase tracking-[0.12em] text-brand-muted">
              {collection.availabilityStatus === "OCR_REQUIRED" ? "OCR required" : "Staged"}
            </span>
          </div>
          <dl className="mt-300 grid grid-cols-3 gap-100 border-y border-brand-line py-200 text-caption-2">
            <div>
              <dt className="text-brand-muted">Narrations</dt>
              <dd className="mt-50 text-brand-forest">{collection.recordCount.toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-brand-muted">Books</dt>
              <dd className="mt-50 text-brand-forest">{collection.bookCount}</dd>
            </div>
            <div>
              <dt className="text-brand-muted">PDFs</dt>
              <dd className="mt-50 text-brand-forest">{collection.pdfCount}</dd>
            </div>
          </dl>
          {collection.sourceDefects.length > 0 ? (
            <p className="mt-200 text-caption-3 text-state-error">
              {collection.sourceDefects.length} source file defect{collection.sourceDefects.length === 1 ? "" : "s"} disclosed
            </p>
          ) : null}
          <div className="mt-300">
            <ActionLink
              href={withHadithLanguage(hadithCollectionPath(collection.slug), language.code)}
              variant="secondary"
              size="sm"
            >
              Open collection
            </ActionLink>
          </div>
        </article>
      ))}
    </div>
  );
}

export function HadithItemList({
  items,
  language,
  emptyTitle,
  emptyDescription,
}: {
  items: readonly HadithListItemReadModel[];
  language: HadithLanguageContext;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (items.length === 0) {
    return <StatePanel variant="empty" title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ol className="grid gap-150">
      {items.map((item) => (
        <li key={item.id} data-hadith-item={item.id} data-hadith-language={language.code} dir={language.textDirection}>
          <Link
            href={withHadithLanguage(hadithReaderPath(item.id), language.code)}
            className="interactive block rounded-xl border border-brand-line bg-brand-surface p-300 shadow-card hover:border-brand-primary hover:bg-state-hover"
          >
            <div className="flex flex-wrap items-center justify-between gap-100">
              <p className="text-title-2 text-brand-forest">{item.sourceReference}</p>
              {item.hasQualityFlags ? (
                <span className="rounded-full bg-brand-gold/15 px-100 py-50 text-caption-4 uppercase tracking-[0.12em] text-brand-forest">
                  Source warning
                </span>
              ) : null}
            </div>
            <p className="mt-100 line-clamp-2 text-body-6 text-brand-muted">{item.preview}</p>
            <p className="mt-150 text-caption-3 uppercase tracking-[0.12em] text-brand-gold-accessible">Read narration</p>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function HadithSearchForm({
  collections,
  language,
  query,
  collectionSlug,
  bookNumber,
  sourceNumber,
}: {
  collections: readonly HadithCollectionSummaryReadModel[];
  language: HadithLanguageContext;
  query: string;
  collectionSlug: string;
  bookNumber: string;
  sourceNumber: string;
}) {
  return (
    <form
      action={hadithSearchPath()}
      method="get"
      role="search"
      aria-label="Search staged Hadith narrations"
      className="grid gap-200 rounded-2xl border border-brand-line bg-brand-surface p-300 shadow-card md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_auto] md:items-end"
    >
      <input type="hidden" name="lang" value={language.code} />
      <label className="grid gap-100">
        <span className="text-caption-3 uppercase tracking-[0.12em] text-brand-muted">Words</span>
        <input
          type="search"
          name="q"
          maxLength={160}
          defaultValue={query}
          placeholder="Search narration text"
          className="w-full rounded-md border border-brand-line bg-brand-ivory px-100 py-75 text-body-6 text-brand-forest"
        />
      </label>
      <label className="grid gap-100">
        <span className="text-caption-3 uppercase tracking-[0.12em] text-brand-muted">Collection</span>
        <select
          name="collection"
          defaultValue={collectionSlug}
          className="w-full rounded-md border border-brand-line bg-brand-ivory px-100 py-75 text-body-6 text-brand-forest"
        >
          <option value="">All collections</option>
          {collections.map((collection) => (
            <option key={collection.id} value={collection.slug}>
              {collection.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-100">
        <span className="text-caption-3 uppercase tracking-[0.12em] text-brand-muted">Book</span>
        <input
          type="number"
          name="book"
          min={1}
          defaultValue={bookNumber}
          placeholder="e.g. 4"
          className="w-full rounded-md border border-brand-line bg-brand-ivory px-100 py-75 text-body-6 text-brand-forest"
        />
      </label>
      <label className="grid gap-100">
        <span className="text-caption-3 uppercase tracking-[0.12em] text-brand-muted">Hadith number</span>
        <input
          type="number"
          name="number"
          min={1}
          defaultValue={sourceNumber}
          placeholder="e.g. 255"
          className="w-full rounded-md border border-brand-line bg-brand-ivory px-100 py-75 text-body-6 text-brand-forest"
        />
      </label>
      <button
        type="submit"
        className="interactive rounded-md bg-brand-primary px-100 py-75 text-button-md text-brand-surface shadow-card hover:bg-brand-primary-dark"
      >
        Search
      </button>
    </form>
  );
}

export function formatHadithFlag(flag: string): string {
  return flag
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

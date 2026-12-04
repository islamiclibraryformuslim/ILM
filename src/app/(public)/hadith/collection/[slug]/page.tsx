import type { Metadata } from "next";
import {
  HadithItemList,
  HadithLanguageSwitcher,
  HadithUnavailable,
} from "@/components/hadith/HadithUi";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  hadithBookPath,
  hadithCollectionPath,
  hadithHubPath,
  hadithSearchPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";
import { getHadithCollection } from "@/server/services/hadith-reader.service";

type CollectionRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params, searchParams }: CollectionRouteProps): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const result = getHadithCollection(slug, firstParam(query.lang));

  if (!result.ok) {
    return {
      title: "Hadith collection unavailable",
      description: "This route does not map to the staged Hadith dataset.",
    };
  }

  return {
    title: `${result.data.collection.title} | Hadith`,
    description: result.data.language.code === "ur"
      ? `Urdu source inventory for ${result.data.collection.title}. Narration text requires OCR.`
      : `Browse ${result.data.collection.recordCount.toLocaleString()} staged narrations from ${result.data.collection.title}.`,
  };
}

export default async function HadithCollectionRoutePage({ params, searchParams }: CollectionRouteProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const result = getHadithCollection(slug, firstParam(query.lang));

  if (!result.ok) {
    return (
      <HadithUnavailable
        title="Collection unavailable"
        description="This collection route does not map to the staged Hadith dataset."
        breadcrumbs={[
          { label: "Categories", href: "/categories" },
          { label: "Hadith", href: "/hadith" },
          { label: "Collection" },
        ]}
        stateTitle="Hadith collection content is unavailable"
        stateDescription="Choose a collection from the Hadith library to open its staged books and narrations."
      />
    );
  }

  const { collection, books, chapters, recentHadiths, language } = result.data;
  const isUrdu = language.code === "ur";
  const basePath = hadithCollectionPath(collection.slug);

  return (
    <>
      <div data-hadith-language={language.code} dir={language.textDirection}>
        <PageHero
          compact
          eyebrow={`${collection.unitLabel} collection`}
          title={collection.title}
          description={
            isUrdu
              ? `${collection.pdfCount} supplied Urdu PDFs are inventoried. Narration records require OCR and qualified review.`
              : `${collection.recordCount.toLocaleString()} staged narrations across ${collection.bookCount} books, extracted from ${collection.pdfCount} supplied PDFs.`
          }
          breadcrumbs={[
            { label: "Categories", href: "/categories" },
            { label: "Hadith", href: withHadithLanguage(hadithHubPath(), language.code) },
            { label: collection.title },
          ]}
          actions={
            <ActionLink
              href={withHadithLanguage(hadithSearchPath(), language.code)}
              variant="gold"
              size="md"
            >
              Search this library
            </ActionLink>
          }
          aside={
            <aside
              aria-label="Collection status"
              className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[320px] lg:justify-self-end"
            >
              <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Collection status</p>
              <dl className="mt-200 grid grid-cols-2 gap-200">
                <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                  <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Books</dt>
                  <dd className="mt-50 text-heading-4 text-brand-gold">{collection.bookCount}</dd>
                </div>
                <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                  <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Chapters</dt>
                  <dd className="mt-50 text-heading-4 text-brand-surface">{chapters.length}</dd>
                </div>
              </dl>
              <p className="mt-300 border-t border-brand-surface/15 pt-200 text-caption-4 text-brand-surface/60">
                {isUrdu ? "Inventory only; OCR required before narration text can be shown." : "Staged English translation text; not approved for publication."}
              </p>
            </aside>
          }
        />
      </div>

      <section
        aria-label="Hadith collection content"
        data-hadith-language={language.code}
        dir={language.textDirection}
        className="bg-brand-ivory py-700 lg:py-800"
      >
        <Container>
          <HadithLanguageSwitcher
            language={language.code}
            enHref={basePath}
            urHref={withHadithLanguage(basePath, "ur")}
          />
          {collection.sourceDefects.length > 0 ? (
            <Card tone="ivory" className="mb-400 mt-300">
              <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Source defect disclosed</p>
              <h2 className="mt-200 text-heading-6 text-brand-forest">Some source PDFs could not be extracted</h2>
              <p className="mt-200 text-body-6 text-brand-muted">
                The affected units are listed as unavailable. No replacement text has been supplied.
              </p>
              <ul className="mt-200 grid gap-100 text-caption-3 text-brand-forest">
                {collection.sourceDefects.map((defect) => (
                  <li key={defect.pdf}>
                    <span className="font-semibold">{defect.pdf}</span> — {defect.reason}
                    {defect.error ? ` (${defect.error})` : ""}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <SectionHeading
            eyebrow={isUrdu ? "Volumes in this collection" : "Books in this collection"}
            title={isUrdu ? "Browse by volume" : "Browse by book"}
            description={
              isUrdu
                ? "Volume numbers are derived from Urdu source filenames. No equivalence with English book numbering is claimed."
                : "Book numbers follow the source PDF filenames, including gaps where the supplied batch has no file."
            }
          />
          <div className="grid gap-150 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                data-hadith-book={book.number}
                data-hadith-language={language.code}
                className="rounded-xl border border-brand-line bg-brand-surface p-300 shadow-card"
              >
                <div className="flex items-start justify-between gap-200">
                  <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-gold-accessible">
                    {collection.unitLabel} {book.number}
                  </p>
                  {book.availabilityStatus === "AVAILABLE" ? null : (
                    <span className="rounded-full bg-brand-forest/10 px-100 py-50 text-caption-4 uppercase tracking-[0.12em] text-brand-forest">
                      {isUrdu ? "OCR required" : "Unavailable"}
                    </span>
                  )}
                </div>
                <h3 className="mt-100 text-title-2 text-brand-forest">{book.title}</h3>
                <p className="mt-100 text-caption-3 text-brand-muted">
                  {book.hadithCount.toLocaleString()} narrations · {book.chapterCount} chapters
                </p>
                <div className="mt-200">
                  <ActionLink
                    href={withHadithLanguage(hadithBookPath(collection.slug, book.number), language.code)}
                    variant="secondary"
                    size="sm"
                  >
                    {isUrdu ? "Open volume" : "Open book"}
                  </ActionLink>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-500 grid gap-400 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <SectionHeading eyebrow="Chapter index" title="Chapters" />
              {chapters.length === 0 ? (
                <p className="text-body-6 text-brand-muted">
                  {isUrdu ? "Chapter data requires OCR and review." : "No chapters are available for this collection."}
                </p>
              ) : (
                <ol className="grid gap-100">
                  {chapters.slice(0, 80).map((chapter) => (
                    <li
                      key={chapter.id}
                      className="flex items-start justify-between gap-200 rounded-lg border border-brand-line bg-brand-surface px-200 py-150"
                    >
                      <span className="text-body-6 text-brand-forest">{chapter.title}</span>
                      <span className="shrink-0 text-caption-3 text-brand-muted">{chapter.hadithCount}</span>
                    </li>
                  ))}
                </ol>
              )}
              {chapters.length > 80 ? (
                <p className="mt-200 text-caption-3 text-brand-muted">
                  Showing the first 80 of {chapters.length} chapters. Use a book page for the full chapter list.
                </p>
              ) : null}
            </div>
            <div>
              <SectionHeading eyebrow="Recently staged" title="Sample narrations" />
              <HadithItemList
                items={recentHadiths}
                language={language}
                emptyTitle={isUrdu ? "No Urdu narration records extracted" : "No narrations in this collection"}
                emptyDescription={
                  isUrdu
                    ? "The Urdu PDFs require OCR and review before narration records can be displayed."
                    : "This collection has no extracted narration records in the staged dataset."
                }
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

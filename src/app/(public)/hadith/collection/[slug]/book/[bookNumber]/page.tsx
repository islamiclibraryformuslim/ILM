import type { Metadata } from "next";
import {
  HadithItemList,
  HadithLanguageSwitcher,
  HadithUnavailable,
} from "@/components/hadith/HadithUi";
import { ActionLink } from "@/components/ui/ActionLink";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatePanel } from "@/components/ui/StatePanel";
import {
  hadithBookPath,
  hadithCollectionPath,
  hadithHubPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";
import { hadithBookNumberParamSchema } from "@/modules/hadith/validators";
import { getHadithBook } from "@/server/services/hadith-reader.service";

type BookRouteProps = {
  params: Promise<{ slug: string; bookNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseRoute(params: { slug: string; bookNumber: string }, language: string | undefined) {
  const numberResult = hadithBookNumberParamSchema.safeParse(params.bookNumber);
  if (!numberResult.success) {
    return null;
  }
  return getHadithBook(params.slug, numberResult.data, language);
}

export async function generateMetadata({ params, searchParams }: BookRouteProps): Promise<Metadata> {
  const [{ slug, bookNumber }, query] = await Promise.all([params, searchParams]);
  const result = parseRoute({ slug, bookNumber }, firstParam(query.lang));

  if (!result?.ok) {
    return {
      title: "Hadith book unavailable",
      description: "This book route does not map to the staged Hadith dataset.",
    };
  }

  return {
    title: `${result.data.collection.title} ${result.data.book.number}: ${result.data.book.title}`,
    description: result.data.language.code === "ur"
      ? `Urdu source inventory volume ${result.data.book.number} from ${result.data.collection.title}. Text requires OCR.`
      : `Read staged narration text from ${result.data.collection.title}, book ${result.data.book.number}.`,
  };
}

export default async function HadithBookRoutePage({ params, searchParams }: BookRouteProps) {
  const [{ slug, bookNumber }, query] = await Promise.all([params, searchParams]);
  const result = parseRoute({ slug, bookNumber }, firstParam(query.lang));

  if (!result?.ok) {
    return (
      <HadithUnavailable
        title="Book unavailable"
        description="This book route does not map to the staged Hadith dataset."
        breadcrumbs={[
          { label: "Categories", href: "/categories" },
          { label: "Hadith", href: "/hadith" },
          { label: "Book" },
        ]}
        stateTitle="Hadith book content is unavailable"
        stateDescription="Choose a book from a Hadith collection to open its staged narrations."
      />
    );
  }

  const { collection, book, chapters, hadiths, unavailableReason, language } = result.data;
  const isUrdu = language.code === "ur";
  const collectionHref = withHadithLanguage(hadithCollectionPath(collection.slug), language.code);
  const bookHref = hadithBookPath(collection.slug, book.number);

  return (
    <>
      <div data-hadith-language={language.code} dir={language.textDirection}>
        <PageHero
          compact
          eyebrow={`${collection.unitLabel} ${book.number}`}
          title={book.title}
          description={
            isUrdu
              ? `${book.hadithCount} narration records are currently available from this Urdu source volume.`
              : `${book.hadithCount.toLocaleString()} staged narrations and ${book.chapterCount} chapters from ${collection.title}.`
          }
          breadcrumbs={[
            { label: "Categories", href: "/categories" },
            { label: "Hadith", href: withHadithLanguage(hadithHubPath(), language.code) },
            { label: collection.title, href: collectionHref },
            { label: `${collection.unitLabel} ${book.number}` },
          ]}
          actions={
            <ActionLink href={collectionHref} variant="onDark" size="md">
              Back to collection
            </ActionLink>
          }
        />
      </div>

      <section
        aria-label={`${collection.title} ${collection.unitLabel} ${book.number}`}
        data-hadith-book-content
        data-hadith-language={language.code}
        dir={language.textDirection}
        className="bg-brand-ivory py-700 lg:py-800"
      >
        <Container>
          <HadithLanguageSwitcher
            language={language.code}
            enHref={bookHref}
            urHref={withHadithLanguage(bookHref, "ur")}
          />
          {unavailableReason ? (
            <StatePanel
              variant="empty"
              title={isUrdu ? "This Urdu volume requires OCR" : "This book has no extracted source file"}
              description={
                isUrdu
                  ? `${unavailableReason} No Urdu narration text has been inferred or substituted.`
                  : `The supplied source file is unavailable: ${unavailableReason}. No text or chapter data has been substituted.`
              }
              action={{ href: collectionHref, label: isUrdu ? "Back to Urdu collection" : "Back to collection" }}
            />
          ) : null}

          {chapters.length > 0 ? (
            <div className={unavailableReason ? "mt-400" : "mt-300"}>
              <SectionHeading eyebrow="Chapter index" title="Chapters in this book" />
              <ol className="grid gap-100 sm:grid-cols-2 lg:grid-cols-3">
                {chapters.map((chapter) => (
                  <li
                    key={chapter.id}
                    className="rounded-xl border border-brand-line bg-brand-surface p-200 text-body-6 text-brand-forest"
                  >
                    <span>{chapter.title}</span>
                    <span className="mt-100 block text-caption-3 text-brand-muted">{chapter.hadithCount} narrations</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="mt-500">
            <SectionHeading
              eyebrow="Narration index"
              title="Staged narrations"
              description={
                isUrdu
                  ? "Urdu narration text will appear only after OCR, source review, and verified numbering."
                  : "Source numbering and references are preserved exactly as extracted from the supplied PDF."
              }
            />
            <HadithItemList
              items={hadiths}
              language={language}
              emptyTitle={isUrdu ? "No Urdu narration records extracted" : "No narrations were extracted for this book"}
              emptyDescription={
                isUrdu
                  ? "The route exists in the source inventory, but no Urdu narration records were fabricated."
                  : "The route exists in the source inventory, but no narration records were available in the staged dataset."
              }
            />
          </div>
        </Container>
      </section>
    </>
  );
}

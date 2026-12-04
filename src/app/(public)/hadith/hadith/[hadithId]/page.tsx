import type { Metadata } from "next";
import { formatHadithFlag, HadithUnavailable } from "@/components/hadith/HadithUi";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import {
  hadithCollectionPath,
  hadithHubPath,
  hadithReaderPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";
import { getHadithReader } from "@/server/services/hadith-reader.service";

type ReaderRouteProps = {
  params: Promise<{ hadithId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params, searchParams }: ReaderRouteProps): Promise<Metadata> {
  const [{ hadithId }, query] = await Promise.all([params, searchParams]);
  const result = getHadithReader(hadithId, firstParam(query.lang));

  if (!result.ok) {
    return {
      title: "Hadith unavailable",
      description: "This narration does not map to the staged Hadith dataset.",
    };
  }

  return {
    title: `${result.data.hadith.sourceReference}`,
    description: `Read staged English text for ${result.data.hadith.sourceReference}.`,
  };
}

export default async function HadithReaderRoutePage({ params, searchParams }: ReaderRouteProps) {
  const [{ hadithId }, query] = await Promise.all([params, searchParams]);
  const result = getHadithReader(hadithId, firstParam(query.lang));

  if (!result.ok) {
    return (
      <HadithUnavailable
        title="Narration unavailable"
        description="This narration route does not map to the staged Hadith dataset."
        breadcrumbs={[
          { label: "Categories", href: "/categories" },
          { label: "Hadith", href: "/hadith" },
          { label: "Narration" },
        ]}
        stateTitle="Hadith narration content is unavailable"
        stateDescription={result.message}
      />
    );
  }

  const { hadith, collection, book, previousHadith, nextHadith } = result.data;
  const languageCode = hadith.language === "ur" ? "ur" : "en";

  return (
    <>
      <div data-hadith-language={languageCode} dir="ltr">
        <PageHero
          compact
          eyebrow="Staged narration"
          title={hadith.sourceReference}
          description={`English translation text from ${collection.title}. This record is not approved for publication.`}
          breadcrumbs={[
            { label: "Categories", href: "/categories" },
            { label: "Hadith", href: withHadithLanguage(hadithHubPath(), "en") },
            { label: collection.title, href: withHadithLanguage(hadithCollectionPath(collection.slug), "en") },
            { label: hadith.sourceReference },
          ]}
          actions={
            <ActionLink
              href={withHadithLanguage(hadithCollectionPath(collection.slug), "en")}
              variant="onDark"
              size="md"
            >
              Back to collection
            </ActionLink>
          }
        />
      </div>

      <section
        aria-label={`${hadith.sourceReference} reader`}
        data-hadith-reader
        data-hadith-language={languageCode}
        dir={hadith.textDirection}
        className="bg-brand-ivory py-700 lg:py-800"
      >
        <Container>
          <div className="grid gap-400 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
            <article className="rounded-2xl border border-brand-line bg-brand-surface p-400 shadow-card">
              <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">
                {hadith.languageRole} · {hadith.language.toUpperCase()}
              </p>
              <h2 className="mt-200 text-heading-5 text-brand-forest">{hadith.sourceReference}</h2>
              {hadith.chapterTitle ? (
                <p className="mt-100 text-body-6 text-brand-muted">{hadith.chapterTitle}</p>
              ) : null}
              {hadith.qualityFlags.length > 0 ? (
                <ul className="mt-300 flex flex-wrap gap-100" aria-label="Source quality flags">
                  {hadith.qualityFlags.map((flag) => (
                    <li
                      key={flag}
                      className="rounded-full bg-brand-gold/15 px-100 py-50 text-caption-4 uppercase tracking-[0.12em] text-brand-forest"
                    >
                      {formatHadithFlag(flag)}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div
                dir={hadith.textDirection}
                data-hadith-text-direction={hadith.textDirection}
                className="mt-400 whitespace-pre-line border-t border-brand-line pt-400 text-body-3 leading-[1.9] text-brand-charcoal"
              >
                {hadith.translationText}
              </div>
              {hadith.attributionText ? (
                <p className="mt-400 border-t border-brand-line pt-300 text-body-6 text-brand-muted">
                  Source attribution note: {hadith.attributionText}
                </p>
              ) : null}
              <div className="mt-400 flex flex-wrap justify-between gap-200 border-t border-brand-line pt-300">
                {previousHadith ? (
                  <ActionLink
                    href={withHadithLanguage(hadithReaderPath(previousHadith.id), "en")}
                    variant="secondary"
                    size="sm"
                  >
                    Previous: {previousHadith.sourceReference}
                  </ActionLink>
                ) : (
                  <span />
                )}
                {nextHadith ? (
                  <ActionLink
                    href={withHadithLanguage(hadithReaderPath(nextHadith.id), "en")}
                    variant="secondary"
                    size="sm"
                  >
                    Next: {nextHadith.sourceReference}
                  </ActionLink>
                ) : null}
              </div>
            </article>

            <aside aria-label="Hadith provenance" className="grid content-start gap-200">
              <Card tone="dark">
                <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Publication status</p>
                <p className="mt-200 text-title-2 text-brand-surface">Staged · not approved</p>
                <p className="mt-200 text-body-6 text-brand-surface/70">
                  No grading, translator, or edition claim is made beyond the supplied source metadata. Urdu correspondence is not asserted.
                </p>
              </Card>
              <Card tone="surface">
                <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Source reference</p>
                <dl className="mt-200 grid gap-200 text-caption-2">
                  <div>
                    <dt className="text-brand-muted">Collection</dt>
                    <dd className="mt-50 text-brand-forest">{hadith.collectionTitle}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Book</dt>
                    <dd className="mt-50 text-brand-forest">{book ? `${book.number}. ${book.title}` : hadith.bookTitle}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Source number</dt>
                    <dd className="mt-50 text-brand-forest">{hadith.sourceNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Source page</dt>
                    <dd className="mt-50 break-words text-brand-forest">{hadith.source.pageRange}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Source PDF</dt>
                    <dd className="mt-50 break-words text-brand-forest">{hadith.source.pdf}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Grading</dt>
                    <dd className="mt-50 text-brand-forest">{hadith.grading ?? "Not established in supplied source"}</dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Translator</dt>
                    <dd className="mt-50 text-brand-forest">
                      {hadith.translator ?? "Not established in supplied source"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-muted">Arabic source text</dt>
                    <dd className="mt-50 text-brand-forest">Not supplied in this English batch</dd>
                  </div>
                </dl>
              </Card>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

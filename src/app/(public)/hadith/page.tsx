import type { Metadata } from "next";
import {
  HadithCollectionGrid,
  HadithLanguageSwitcher,
  HadithStatusNotice,
  HadithUnavailable,
} from "@/components/hadith/HadithUi";
import { ModuleGrid } from "@/components/content/ModuleGrid";
import { ModuleIcon } from "@/components/product/ModuleIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  hadithCollectionPath,
  hadithHubPath,
  hadithSearchPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";
import { getHadithOverview } from "@/server/services/hadith-reader.service";

export const metadata: Metadata = {
  title: "Hadith",
  description: "Browse staged, source-linked English Hadith text and an inventory of Urdu source collections.",
};

type HadithPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HadithPage({ searchParams }: HadithPageProps) {
  const params = await searchParams;
  const result = getHadithOverview(firstParam(params.lang));

  if (!result.ok) {
    return (
      <HadithUnavailable
        title="Hadith collections"
        description="The staged Hadith dataset could not be loaded for this reader."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Hadith" }]}
        stateTitle="The Hadith reader is unavailable"
        stateDescription="No narration text is displayed because the staged dataset could not be loaded."
      />
    );
  }

  const { language, collections, totalHadiths, totalPdfCount } = result.data;
  const firstCollection = collections[0];
  const isUrdu = language.code === "ur";
  const heroDescription = isUrdu
    ? "Urdu source collections are inventoried independently. Text extraction requires OCR, so no Urdu narration records are displayed."
    : "Browse source-linked English narration text with collection, book, and number navigation. Every view shows its staged publication status.";

  return (
    <>
      <div data-hadith-hero data-hadith-language={language.code} dir={language.textDirection}>
        <PageHero
          compact
          eyebrow={isUrdu ? "Urdu Hadith inventory" : "Staged Hadith library"}
          title="Hadith Collections"
          description={heroDescription}
          breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Hadith" }]}
          icon={<ModuleIcon slug="hadith" className="h-600 w-600" />}
          actions={
            <>
              <ActionLink
                href={withHadithLanguage(hadithSearchPath(), language.code)}
                variant="gold"
                size="md"
              >
                Search narrations
              </ActionLink>
              {firstCollection ? (
                <ActionLink
                  href={withHadithLanguage(hadithCollectionPath(firstCollection.slug), language.code)}
                  variant="onDark"
                  size="md"
                >
                  Open first collection
                </ActionLink>
              ) : null}
            </>
          }
          aside={
            <aside
              aria-label="Hadith library at a glance"
              className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[330px]"
            >
              <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Library at a glance</p>
              <dl className="mt-200 grid grid-cols-3 gap-200">
                <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                  <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Collections</dt>
                  <dd className="mt-50 text-heading-4 text-brand-gold">{collections.length}</dd>
                </div>
                <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                  <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Narrations</dt>
                  <dd className="mt-50 text-title-2 text-brand-surface">{totalHadiths.toLocaleString()}</dd>
                </div>
                <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                  <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Source PDFs</dt>
                  <dd className="mt-50 text-title-2 text-brand-surface">{totalPdfCount}</dd>
                </div>
              </dl>
              <p className="mt-300 border-t border-brand-surface/15 pt-200 text-caption-4 text-brand-surface/60">
                {isUrdu
                  ? "Inventory metadata is source-derived; narration text requires OCR and qualified review."
                  : "Text is extracted verbatim from the supplied English PDF batch and is not approved for publication."}
              </p>
            </aside>
          }
        />
      </div>

      <section
        id="hadith-library"
        aria-label="Hadith collection library"
        data-hadith-language={language.code}
        dir={language.textDirection}
        className="bg-brand-ivory py-700 lg:py-800"
      >
        <Container>
          <SectionHeading
            eyebrow={isUrdu ? "Independent Urdu inventory" : "Source-linked navigation"}
            title="Choose a collection"
            description={
              isUrdu
                ? "Collection and volume labels follow the supplied Urdu filenames. No English numbering is assumed for Urdu sources."
                : "Collections, books, and narration numbers follow the supplied PDFs. Duplicate numbers and source defects are disclosed instead of corrected."
            }
            className="mb-300"
          />
          <HadithLanguageSwitcher
            language={language.code}
            enHref={hadithHubPath()}
            urHref={withHadithLanguage(hadithHubPath(), "ur")}
          />
          <HadithStatusNotice
            edition={result.data.edition}
            validation={result.data.validation}
            language={language}
            className="mt-300"
          />
          <div className="mt-400">
            <HadithCollectionGrid collections={collections} language={language} />
          </div>
          <div className="mt-400 grid gap-200 md:grid-cols-2">
            <Card tone="surface">
              <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Language policy</p>
              <h2 className="mt-200 text-heading-6 text-brand-forest">
                {isUrdu ? "Urdu inventory, no inferred text" : "English translation text only"}
              </h2>
              <p className="mt-200 text-body-6 text-brand-muted">
                {language.note}
              </p>
            </Card>
            <Card tone="surface">
              <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Reader conventions</p>
              <h2 className="mt-200 text-heading-6 text-brand-forest">References before interpretation</h2>
              <p className="mt-200 text-body-6 text-brand-muted">
                Source references and filenames are preserved. Grading, translator details, and cross-language links remain
                empty unless the supplied sources establish them.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      <ModuleGrid />
    </>
  );
}

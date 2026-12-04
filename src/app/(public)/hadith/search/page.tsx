import type { Metadata } from "next";
import {
  HadithItemList,
  HadithLanguageSwitcher,
  HadithSearchForm,
  HadithUnavailable,
} from "@/components/hadith/HadithUi";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatePanel } from "@/components/ui/StatePanel";
import { hadithHubPath, hadithSearchPath, withHadithLanguage } from "@/modules/hadith/routes";
import { getHadithOverview, getHadithSearch } from "@/server/services/hadith-reader.service";

export const metadata: Metadata = {
  title: "Search Hadith",
  description: "Search staged English Hadith text and review the independent Urdu source inventory.",
};

type SearchRouteProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function switchHref(params: Record<string, string | string[] | undefined>, language: "en" | "ur"): string {
  const search = new URLSearchParams();
  for (const key of ["q", "collection", "book", "number"]) {
    const value = firstParam(params[key]);
    if (value) {
      search.set(key, value);
    }
  }
  search.set("lang", language);
  const query = search.toString();
  return `${hadithSearchPath()}?${query}`;
}

export default async function HadithSearchPage({ searchParams }: SearchRouteProps) {
  const params = await searchParams;
  const languageParam = firstParam(params.lang);
  const overviewResult = getHadithOverview(languageParam || undefined);
  const query = firstParam(params.q).trim();
  const collectionSlug = firstParam(params.collection).trim();
  const bookNumber = firstParam(params.book).trim();
  const sourceNumber = firstParam(params.number).trim();
  const hasCriteria =
    query.length > 0 || collectionSlug.length > 0 || bookNumber.length > 0 || sourceNumber.length > 0;
  const searchResult = hasCriteria
    ? getHadithSearch({
        lang: languageParam,
        q: query,
        collection: collectionSlug,
        book: bookNumber,
        number: sourceNumber,
      })
    : null;

  if (!overviewResult.ok) {
    return (
      <HadithUnavailable
        title="Hadith search"
        description="The staged Hadith dataset could not be loaded for search."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Hadith", href: "/hadith" }, { label: "Search" }]}
        stateTitle="Hadith search is unavailable"
        stateDescription="No narration text is displayed because the staged dataset could not be loaded."
      />
    );
  }

  if (searchResult && !searchResult.ok) {
    return (
      <HadithUnavailable
        title="Hadith search"
        description="That search request could not be processed."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Hadith", href: "/hadith" }, { label: "Search" }]}
        stateTitle="Hadith search could not run"
        stateDescription={searchResult.message}
      />
    );
  }

  const { language } = overviewResult.data;
  const isUrdu = language.code === "ur";

  return (
    <>
      <div data-hadith-language={language.code} dir={language.textDirection}>
        <PageHero
          compact
          eyebrow={isUrdu ? "Urdu inventory search" : "Staged Hadith search"}
          title="Search narrations"
          description={
            isUrdu
              ? "Urdu PDFs are inventoried but not searchable at narration level until OCR and review are complete."
              : "Search extracted English narration text, collection names, chapter titles, book numbers, and source references."
          }
          breadcrumbs={[
            { label: "Categories", href: "/categories" },
            { label: "Hadith", href: withHadithLanguage(hadithHubPath(), language.code) },
            { label: "Search" },
          ]}
        />
      </div>

      <section
        aria-label="Hadith search"
        data-hadith-search
        data-hadith-language={language.code}
        dir={language.textDirection}
        className="bg-brand-ivory py-700 lg:py-800"
      >
        <Container>
          <HadithLanguageSwitcher
            language={language.code}
            enHref={switchHref(params, "en")}
            urHref={switchHref(params, "ur")}
          />
          <div className="mt-300">
            <HadithSearchForm
              collections={overviewResult.data.collections}
              language={language}
              query={query}
              collectionSlug={collectionSlug}
              bookNumber={bookNumber}
              sourceNumber={sourceNumber}
            />
          </div>

          <div className="mt-500">
            {searchResult?.ok ? (
              <>
                <SectionHeading
                  eyebrow="Search results"
                  title={`${searchResult.data.total.toLocaleString()} matching narrations`}
                  description={
                    isUrdu
                      ? language.note
                      : searchResult.data.truncated
                        ? "Showing the first 100 matches. Narrow the query to see more focused results."
                        : "Source references and numbering are preserved from the staged dataset."
                  }
                />
                <div data-hadith-search-results>
                  <HadithItemList
                    items={searchResult.data.results}
                    language={searchResult.data.language}
                    emptyTitle={isUrdu ? "No Urdu narration records to search" : "No narrations matched"}
                    emptyDescription={
                      isUrdu
                        ? language.note
                        : "Try fewer words, another collection, a book number, or a different source number."
                    }
                  />
                </div>
              </>
            ) : (
              <StatePanel
                variant="empty"
                title="Start with a word or number"
                description={
                  isUrdu
                    ? language.note
                    : "Search by narration text, chapter title, source reference, collection, book number, or source Hadith number."
                }
              />
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

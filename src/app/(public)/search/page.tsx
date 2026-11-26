import type { Metadata } from "next";
import Link from "next/link";
import { DemoNotice } from "@/components/content/DemoNotice";
import { HomeIcon } from "@/components/home/HomeIcon";
import { ModuleIcon } from "@/components/product/ModuleIcon";
import { SearchBox } from "@/components/search/SearchBox";
import { ActionLink } from "@/components/ui/ActionLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { StatePanel } from "@/components/ui/StatePanel";
import { contentModules } from "@/modules/navigation/catalog";
import { searchDemoContent } from "@/modules/search/search.service";
import { searchQuerySchema } from "@/server/validators/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search across Noor-e-Islam modules, references and clearly labelled demonstration records.",
};

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[]; module?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const rawQuery = firstValue(params.q) ?? "";
  const parsed = searchQuerySchema.safeParse({
    q: rawQuery,
    module: firstValue(params.module) ?? undefined,
    limit: 10,
  });

  const hits = parsed.success ? searchDemoContent(parsed.data.q, { module: parsed.data.module, limit: parsed.data.limit }) : [];
  const activeModule = parsed.success ? parsed.data.module : undefined;

  return (
    <>
      <PageHero
        eyebrow="Search and discovery"
        title="Find knowledge across modules"
        description="Search is intentionally limited to demonstration records in this foundation build. Use it to explore the planned structure of the library."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Search" }]}
        icon={<HomeIcon name="search" className="h-500 w-500" />}
        aside={
          <div className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[360px]">
            <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Search the library</p>
            <div className="mt-200">
              <SearchBox id="search-hero" defaultValue={rawQuery} tone="dark" />
            </div>
            <p className="mt-100 text-caption-4 text-brand-surface/55">Demonstration records only.</p>
          </div>
        }
      />

      <section className="bg-brand-ivory py-600 lg:py-700">
        <Container>
          <nav aria-label="Filter search by module" className="flex flex-wrap gap-100">
            <Link
              href={rawQuery ? `/search?q=${encodeURIComponent(rawQuery)}` : "/search"}
              aria-current={!activeModule ? "page" : undefined}
              className={`interactive rounded-full border px-200 py-100 text-button-sm ${!activeModule ? "border-brand-primary bg-state-active text-brand-primary-dark" : "border-brand-line bg-brand-surface text-brand-muted hover:border-brand-primary"}`}
            >
              All modules
            </Link>
            {contentModules.map((module) => (
              <Link
                key={module.slug}
                href={`/search?q=${encodeURIComponent(rawQuery)}&module=${module.slug}`}
                aria-current={activeModule === module.slug ? "page" : undefined}
                className={`interactive inline-flex items-center gap-50 rounded-full border px-200 py-100 text-button-sm ${activeModule === module.slug ? "border-brand-primary bg-state-active text-brand-primary-dark" : "border-brand-line bg-brand-surface text-brand-muted hover:border-brand-primary"}`}
              >
                <ModuleIcon slug={module.slug} className="h-200 w-200 shrink-0" />
                {module.shortTitle}
              </Link>
            ))}
          </nav>

          <div className="mt-500 grid gap-400 lg:grid-cols-3">
            <section aria-label="Search results" aria-live="polite" className="lg:col-span-2">
              {!rawQuery ? (
                <StatePanel
                  variant="empty"
                  title="Start with a search term"
                  description="Try a module name, a topic, Dua or Hadith to see demonstration results."
                  illustration="search"
                />
              ) : !parsed.success ? (
                <StatePanel
                  variant="error"
                  title="Search query is invalid"
                  description="Use between 1 and 120 characters and choose a valid module filter."
                  action={{ href: "/search", label: "Clear search" }}
                />
              ) : hits.length === 0 ? (
                <StatePanel
                  variant="empty"
                  title="No demonstration results found"
                  description="Try a broader term or remove the module filter."
                  action={{ href: "/search", label: "Start again" }}
                  illustration="no-results"
                />
              ) : (
                <ul className="grid gap-200">
                  {hits.map((hit) => (
                    <li key={hit.document.id}>
                      <Card className="h-full">
                        <div className="flex flex-wrap gap-100">
                          <Badge tone="green">{hit.document.module.replace("-", " ")}</Badge>
                          <Badge>Demonstration only</Badge>
                        </div>
                        <h2 className="mt-200 text-heading-6 text-brand-forest">
                          <ActionLink href={contentModules.find((module) => module.slug === hit.document.module)?.href ?? "/"} variant="ghost" size="sm" className="px-0">
                            {hit.document.title}
                          </ActionLink>
                        </h2>
                        <p className="mt-100 text-body-6 text-brand-muted">{hit.document.description}</p>
                        <p className="mt-200 text-caption-3 text-brand-gold-accessible">{hit.document.sourceLabel}</p>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <aside aria-label="Search notes" className="grid content-start gap-300">
              <DemoNotice compact />
              <Card tone="ivory">
                <h2 className="text-title-3 text-brand-forest">Search architecture</h2>
                <p className="mt-100 text-body-6 text-brand-muted">
                  Canonical religious text is never normalized in place. Search normalization, aliases and transliteration variants are kept separate.
                </p>
              </Card>
              <Card tone="dark">
                <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold">Need a category?</p>
                <p className="mt-100 text-body-6 text-brand-surface/75">Browse modules by purpose when you are not looking for a specific term.</p>
                <div className="mt-200"><ActionLink href="/categories" variant="onDark" size="sm">Open categories</ActionLink></div>
              </Card>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

import { DemoNotice } from "@/components/content/DemoNotice";
import { ModuleGrid } from "@/components/content/ModuleGrid";
import { ModuleIcon } from "@/components/product/ModuleIcon";
import { SearchBox } from "@/components/search/SearchBox";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ContentModuleDescriptor } from "@/modules/navigation/catalog";

export function ModulePage({ descriptor }: { descriptor: ContentModuleDescriptor }) {
  return (
    <>
      <PageHero
        eyebrow={descriptor.eyebrow}
        title={descriptor.title}
        description={descriptor.description}
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: descriptor.shortTitle }]}
        icon={<ModuleIcon slug={descriptor.slug} className="h-600 w-600" />}
        actions={
          <>
            <ActionLink href="#module-structure" variant="gold" size="md">Explore the structure</ActionLink>
            <ActionLink href="/search" variant="onDark" size="md">Search the library</ActionLink>
          </>
        }
        aside={
          <aside className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[330px]">
            <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Module at a glance</p>
            <dl className="mt-200 grid grid-cols-2 gap-200">
              <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Planned topics</dt>
                <dd className="mt-50 text-heading-4 text-brand-gold">{descriptor.topics.length}</dd>
              </div>
              <div className="rounded-xl border border-brand-surface/15 bg-brand-forest/40 p-200">
                <dt className="text-caption-4 uppercase tracking-[0.14em] text-brand-surface/60">Status</dt>
                <dd className="mt-50 text-title-2 text-brand-surface">Foundation</dd>
              </div>
            </dl>
            <div className="mt-300 border-t border-brand-surface/15 pt-200">
              <SearchBox compact tone="dark" id={`module-${descriptor.slug}-search`} />
              <p className="mt-100 text-caption-4 text-brand-surface/55">Search indexes demonstration records only.</p>
            </div>
          </aside>
        }
      />

      <section id="module-structure" aria-label={`${descriptor.shortTitle} structure`} className="scroll-mt-800 bg-brand-ivory py-700 lg:py-800">
        <Container>
          <DemoNotice />
          <div className="mt-500 grid gap-500 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <SectionHeading
                eyebrow="Planned structure"
                title="How this module is organized"
                description="Each topic is prepared for source references, translation provenance, review status and version history before publication."
              />
              <ol className="grid gap-100">
                {descriptor.topics.map((topic, index) => (
                  <li key={topic} className="group relative flex items-start gap-200 overflow-hidden rounded-xl border border-brand-line bg-brand-surface p-200 shadow-card">
                    <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-state-hover text-caption-3 text-brand-primary-dark">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-body-5 text-brand-forest">{topic}</span>
                      <span className="mt-25 block text-caption-2 text-brand-muted">Planned content area with references and review status.</span>
                    </span>
                    <span aria-hidden="true" className="absolute inset-y-0 end-0 w-25 bg-brand-gold/0 transition-colors group-hover:bg-brand-gold/60" />
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid content-start gap-200">
              <Card tone="ivory">
                <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Source standard</p>
                <h2 className="mt-200 text-heading-6 text-brand-forest">Reference before publication</h2>
                <p className="mt-200 text-body-6 text-brand-muted">
                  Religious content in this module must carry source, reference, license, translation provenance, reviewer approval and version history before publication.
                </p>
              </Card>
              <Card tone="dark">
                <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold">Current status</p>
                <p className="mt-200 text-title-2">Information architecture implemented</p>
                <p className="mt-100 text-body-6 text-brand-surface/70">
                  Verified content is intentionally withheld until licensing and qualified review are complete.
                </p>
                <div className="mt-300">
                  <ActionLink href="/privacy" variant="onDark" size="sm">Read our data policy</ActionLink>
                </div>
              </Card>
              <Card tone="surface">
                <p className="text-caption-3 uppercase tracking-[0.16em] text-brand-gold-accessible">Reading first</p>
                <h2 className="mt-200 text-heading-6 text-brand-forest">Designed for careful reading</h2>
                <p className="mt-200 text-body-6 text-brand-muted">
                  Arabic text, translations and references will use a calm reading layout with clear hierarchy, generous line height and restrained decoration.
                </p>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      <ModuleGrid />
    </>
  );
}

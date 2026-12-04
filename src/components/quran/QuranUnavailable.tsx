import { ActionLink } from "@/components/ui/ActionLink";
import type { BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { StatePanel } from "@/components/ui/StatePanel";

const routeAreas = [
  { title: "Surah routes", description: "Reserved for chapter-level reader navigation." },
  { title: "Ayah routes", description: "Reserved for verse-level reader navigation." },
  { title: "Juz routes", description: "Reserved for juz-level reader navigation." },
  { title: "Page routes", description: "Reserved for Madinah Mushaf page navigation." },
];

export function QuranUnavailable({
  eyebrow,
  title,
  description,
  breadcrumbs,
  stateTitle,
  stateDescription,
}: {
  eyebrow: string;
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
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <ActionLink href="/quran" variant="onDark" size="md">
            Quran overview
          </ActionLink>
        }
        aside={
          <aside
            aria-label="Reader availability"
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
              This route has no validated dataset view.
            </p>
          </aside>
        }
      />

      <section aria-label="Quran content unavailable" className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div data-quran-route-state="unavailable">
            <StatePanel
              variant="empty"
              title={stateTitle}
              description={stateDescription}
              action={{ href: "/categories", label: "Browse other modules" }}
            />
          </div>

          <div className="mt-400 grid gap-200 sm:grid-cols-2 lg:grid-cols-4">
            {routeAreas.map((area) => (
              <section
                key={area.title}
                className="rounded-xl border border-brand-line bg-brand-surface p-300 shadow-card"
                aria-label={area.title}
              >
                <p className="text-title-2 text-brand-forest">{area.title}</p>
                <p className="mt-100 text-body-6 text-brand-muted">{area.description}</p>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

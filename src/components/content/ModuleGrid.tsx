import Link from "next/link";
import { ModuleIcon } from "@/components/product/ModuleIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contentModules } from "@/modules/navigation/catalog";

export function ModuleGrid({ headingId = "all-modules-heading" }: { headingId?: string }) {
  return (
    <section aria-labelledby={headingId} className="border-t border-brand-line bg-brand-surface py-700 lg:py-800">
      <Container>
        <SectionHeading
          id={headingId}
          eyebrow="All modules"
          title="Continue learning"
          description="Every area of the library is available here, with Categories providing a purpose-led overview."
          action={
            <div className="flex flex-wrap gap-100">
              <ActionLink href="/categories" variant="secondary" size="sm">Browse categories</ActionLink>
              <ActionLink href="/search" variant="primary" size="sm">Search the library</ActionLink>
            </div>
          }
        />
        <ul className="grid gap-200 sm:grid-cols-2 xl:grid-cols-4">
          {contentModules.map((module) => (
            <li key={module.slug}>
              <Card className="h-full transition-shadow hover:shadow-floating">
                <div className="flex items-center gap-100">
                  <ModuleIcon slug={module.slug} className="h-300 w-300 shrink-0 text-brand-primary" />
                  <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-gold-accessible">{module.eyebrow}</p>
                </div>
                <h3 className="mt-100 text-heading-6 text-brand-forest">{module.shortTitle}</h3>
                <p className="mt-100 text-body-6 text-brand-muted">{module.description}</p>
                <div className="mt-200">
                  <Link href={module.href} className="interactive text-body-4 text-brand-primary hover:text-brand-primary-dark">
                    Open {module.shortTitle}
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

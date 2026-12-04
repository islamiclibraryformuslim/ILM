import type { ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  icon,
  actions,
  aside,
  compact = false,
  titleClassName = "",
}: {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  icon?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  compact?: boolean;
  titleClassName?: string;
}) {
  return (
    <section
      className={`relative isolate overflow-hidden bg-brand-forest text-brand-surface ${compact ? "pb-600 pt-700" : "pb-700 pt-800 sm:pb-800 lg:pt-900"}`}
      data-brand-surface="dark"
    >
      <img
        src="/images/home/hero-pattern.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-brand-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[320px] w-[320px] rounded-full bg-brand-primary/30 blur-3xl" />

      <Container className="relative">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}

        <div className={`grid gap-500 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.58fr)] lg:items-end ${breadcrumbs ? "mt-400" : ""}`}>
          <div>
            {icon ? (
              <div className="mb-300 inline-flex h-[104px] w-[88px] items-end justify-center rounded-t-full border border-brand-gold/35 bg-brand-gold/10 pb-200 text-brand-gold shadow-floating">
                {icon}
              </div>
            ) : null}
            <p className="text-caption-3 uppercase tracking-[0.22em] text-brand-gold">{eyebrow}</p>
            <h1 className={`mt-200 max-w-[16ch] text-balance text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-brand-surface ${titleClassName}`}>
              {title}
            </h1>
            <p className="mt-300 max-w-prose text-body-3 text-brand-surface/75">{description}</p>
            {actions ? <div className="mt-400 flex flex-wrap gap-200">{actions}</div> : null}
          </div>

          {aside ? <div className="lg:justify-self-end">{aside}</div> : null}
        </div>
      </Container>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-25 bg-brand-gold/50" />
    </section>
  );
}

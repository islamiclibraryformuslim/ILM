import type { ReactNode } from "react";
import { NoorArchitecture } from "@/components/visual/NoorArchitecture";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  id,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`mb-400 flex flex-col gap-200 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className="max-w-prose">
        {eyebrow ? (
          <div className="mb-100 flex items-center gap-100">
            <NoorArchitecture variant="eyebrow" className="h-300 w-300 shrink-0 text-brand-gold-accessible/70" />
            <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold-accessible">{eyebrow}</p>
          </div>
        ) : null}
        <h2 id={id} className="text-heading-4 text-brand-forest sm:text-heading-3">{title}</h2>
        {description ? <p className="mt-200 text-body-3 text-brand-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

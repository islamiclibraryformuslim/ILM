import Link from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const trail = items[0]?.href === "/" ? items : [{ label: "Home", href: "/" }, ...items];

  return (
    <nav aria-label="Breadcrumb" className="text-caption-2 text-brand-surface/60">
      <ol className="flex flex-wrap items-center gap-100">
        {trail.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-100">
            {index > 0 ? <span aria-hidden="true" className="text-brand-gold/50">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="interactive hover:text-brand-gold">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-brand-gold">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

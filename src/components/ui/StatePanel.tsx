import { StateIllustration, type StateIllustrationVariant } from "@/components/product/StateIllustration";
import { ActionLink } from "@/components/ui/ActionLink";

export function StatePanel({
  variant,
  title,
  description,
  action,
  illustration,
}: {
  variant: "empty" | "error" | "loading";
  title: string;
  description: string;
  action?: { href: string; label: string };
  illustration?: StateIllustrationVariant;
}) {
  const label = variant === "loading" ? "Loading" : variant === "error" ? "Error" : "Empty";

  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-400 shadow-card"
      aria-label={label}
      aria-busy={variant === "loading" || undefined}
    >
      <img
        src="/images/home/hero-pattern.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.04]"
      />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-25 bg-brand-gold/60" />
      <div className="relative z-10">
        {variant === "loading" ? (
          <div className="grid gap-200" aria-hidden="true">
            <div className="h-200 w-2/3 animate-pulse rounded-md bg-state-hover" />
            <div className="h-100 w-full animate-pulse rounded-md bg-state-hover" />
            <div className="h-100 w-5/6 animate-pulse rounded-md bg-state-hover" />
          </div>
        ) : (
          <>
            {illustration ? <StateIllustration variant={illustration} className="mb-300 h-800 w-full max-w-[360px]" /> : null}
            <p className={`text-caption-3 uppercase tracking-[0.18em] ${variant === "error" ? "text-state-error" : "text-brand-gold-accessible"}`}>
              {label}
            </p>
            <h2 className="mt-100 text-heading-5 text-brand-forest">{title}</h2>
            <p className="mt-100 max-w-prose text-body-6 text-brand-muted">{description}</p>
            {action ? (
              <div className="mt-300">
                <ActionLink href={action.href} variant="secondary" size="sm">
                  {action.label}
                </ActionLink>
              </div>
            ) : null}
          </>
        )}
        {variant === "error" ? <span className="sr-only" role="alert">{description}</span> : null}
      </div>
    </section>
  );
}

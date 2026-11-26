export type StateIllustrationVariant = "search" | "no-results";

export function StateIllustration({
  variant,
  className = "h-700 w-900",
}: {
  variant: StateIllustrationVariant;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 80"
      data-state-illustration={variant}
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="16"
        y="10"
        width="88"
        height="60"
        rx="8"
        className="text-brand-line"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {variant === "search" ? (
        <path
          d="M28 27h34M28 37h26M28 47h18"
          className="text-brand-line"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ) : (
        <path
          d="M28 27h28M28 37h18"
          className="text-brand-line"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      )}
      <circle
        cx={variant === "search" ? 76 : 75}
        cy={variant === "search" ? 45 : 44}
        r="12"
        className="text-brand-primary"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d={variant === "search" ? "m85 54 9 9" : "m84 53 10 10"}
        className="text-brand-primary"
        stroke="currentColor"
        strokeWidth="2"
      />
      {variant === "search" ? (
        <circle cx="76" cy="45" r="2.5" className="text-brand-gold-accessible" fill="currentColor" stroke="none" />
      ) : (
        <path d="M69 44h12" className="text-brand-gold-accessible" stroke="currentColor" strokeWidth="2" />
      )}
    </svg>
  );
}

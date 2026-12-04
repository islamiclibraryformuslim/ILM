import {
  ILM_BRAND_ARABIC,
  ILM_BRAND_FULL_NAME,
  ILM_MARK_BOOK_LEFT,
  ILM_MARK_BOOK_RIGHT,
  ILM_MARK_BOOK_SPINE,
  ILM_MARK_BOOK_STROKE_WIDTH,
  ILM_MARK_ICON_RADIUS,
  ILM_MARK_INNER,
  ILM_MARK_OUTER,
  ILM_MARK_PALETTE,
  ILM_MARK_SIDE_LEFT,
  ILM_MARK_SIDE_RIGHT,
  ILM_MARK_STAR,
  ILM_MARK_VIEWBOX,
} from "@/lib/brand/ilm-mark";

export type ILMBrandVariant = "full" | "compact" | "icon";

export function ILMMark({
  className = "h-500 w-500",
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark" | "monochrome";
}) {
  const background = variant === "light" ? ILM_MARK_PALETTE.forest : "none";
  const architecture = variant === "monochrome" ? "currentColor" : ILM_MARK_PALETTE.gold;
  const book = variant === "monochrome" ? "currentColor" : ILM_MARK_PALETTE.ivory;

  return (
    <svg viewBox={ILM_MARK_VIEWBOX} data-ilm-mark={variant} className={className} aria-hidden="true" focusable="false">
      {background !== "none" ? <rect width="64" height="64" rx={ILM_MARK_ICON_RADIUS} fill={background} /> : null}
      <path d={ILM_MARK_OUTER} fill={architecture} />
      <path d={ILM_MARK_SIDE_LEFT} fill={architecture} />
      <path d={ILM_MARK_SIDE_RIGHT} fill={architecture} />
      <path d={ILM_MARK_INNER} fill={architecture} />
      <path d={ILM_MARK_STAR} fill={architecture} />
      <path d={ILM_MARK_BOOK_LEFT} fill={book} stroke={architecture} strokeWidth={ILM_MARK_BOOK_STROKE_WIDTH} strokeLinejoin="round" />
      <path d={ILM_MARK_BOOK_RIGHT} fill={book} stroke={architecture} strokeWidth={ILM_MARK_BOOK_STROKE_WIDTH} strokeLinejoin="round" />
      <path d={ILM_MARK_BOOK_SPINE} fill="none" stroke={architecture} strokeWidth={ILM_MARK_BOOK_STROKE_WIDTH} strokeLinecap="round" />
    </svg>
  );
}

export function ILMBrand({
  variant = "full",
  tone = "light",
  className = "",
  markClassName = "h-500 w-500 shrink-0",
}: {
  variant?: ILMBrandVariant;
  tone?: "light" | "dark";
  className?: string;
  markClassName?: string;
}) {
  const primary = tone === "dark" ? "text-brand-surface" : "text-brand-forest";
  const secondary = tone === "dark" ? "text-brand-gold" : "text-brand-gold-accessible";

  if (variant === "icon") {
    return <ILMMark variant={tone === "dark" ? "dark" : "light"} className={className || markClassName} />;
  }

  if (variant === "compact") {
    return (
      <span dir="rtl" lang="ar" className={`arabic-text inline-block leading-none ${primary} ${className}`}>
        {ILM_BRAND_ARABIC}
      </span>
    );
  }

  return (
    <span data-ilm-brand="full" className={`inline-flex items-center gap-100 ${className}`}>
      <ILMMark variant={tone === "dark" ? "dark" : "light"} className={markClassName} />
      <span className="flex min-w-0 flex-col items-start leading-none">
        <span
          dir="rtl"
          lang="ar"
          className={`arabic-text block text-[1.55rem] leading-none tracking-[0.01em] ${primary}`}
        >
          {ILM_BRAND_ARABIC}
        </span>
        <span className={`mt-75 block whitespace-nowrap text-[0.52rem] font-semibold uppercase tracking-[0.13em] ${secondary}`}>
          {ILM_BRAND_FULL_NAME}
        </span>
      </span>
    </span>
  );
}

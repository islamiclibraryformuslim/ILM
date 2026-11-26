import {
  NOOR_MARK_BOOK_LEFT,
  NOOR_MARK_BOOK_RIGHT,
  NOOR_MARK_BOOK_SPINE,
  NOOR_MARK_BOOK_STROKE_WIDTH,
  NOOR_MARK_ICON_RADIUS,
  NOOR_MARK_INNER,
  NOOR_MARK_OUTER,
  NOOR_MARK_PALETTE,
  NOOR_MARK_SIDE_LEFT,
  NOOR_MARK_SIDE_RIGHT,
  NOOR_MARK_STAR,
  NOOR_MARK_VIEWBOX,
} from "@/lib/brand/noor-mark";

export type BrandMarkVariant = "light" | "dark" | "monochrome";

export function BrandMark({
  className = "h-500 w-500",
  variant = "light",
}: {
  className?: string;
  variant?: BrandMarkVariant;
}) {
  const background = variant === "light" ? NOOR_MARK_PALETTE.forest : "none";
  const architecture = variant === "monochrome" ? "currentColor" : NOOR_MARK_PALETTE.gold;
  const book = variant === "monochrome" ? "currentColor" : NOOR_MARK_PALETTE.ivory;

  return (
    <svg viewBox={NOOR_MARK_VIEWBOX} data-brand-mark={variant} className={className} aria-hidden="true" focusable="false">
      {background !== "none" ? <rect width="64" height="64" rx={NOOR_MARK_ICON_RADIUS} fill={background} /> : null}
      <path d={NOOR_MARK_OUTER} fill={architecture} />
      <path d={NOOR_MARK_SIDE_LEFT} fill={architecture} />
      <path d={NOOR_MARK_SIDE_RIGHT} fill={architecture} />
      <path d={NOOR_MARK_INNER} fill={architecture} />
      <path d={NOOR_MARK_STAR} fill={architecture} />
      <path d={NOOR_MARK_BOOK_LEFT} fill={book} stroke={architecture} strokeWidth={NOOR_MARK_BOOK_STROKE_WIDTH} strokeLinejoin="round" />
      <path d={NOOR_MARK_BOOK_RIGHT} fill={book} stroke={architecture} strokeWidth={NOOR_MARK_BOOK_STROKE_WIDTH} strokeLinejoin="round" />
      <path d={NOOR_MARK_BOOK_SPINE} fill="none" stroke={architecture} strokeWidth={NOOR_MARK_BOOK_STROKE_WIDTH} strokeLinecap="round" />
    </svg>
  );
}

import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";

export function Logo({
  compact = false,
  tone = "light",
  onClick,
}: {
  compact?: boolean;
  tone?: "light" | "dark";
  onClick?: () => void;
}) {
  return (
    <Link href="/" onClick={onClick} className="interactive flex items-center gap-100 rounded-md" aria-label="Noor-e-Islam home">
      <BrandMark variant={tone === "dark" ? "dark" : "light"} className="h-500 w-500 shrink-0" />
      {!compact ? (
        <span className="flex flex-col leading-tight">
          <span className={`text-title-3 ${tone === "dark" ? "text-brand-surface" : "text-brand-forest"}`}>Noor</span>
          <span className={`text-caption-3 uppercase ${tone === "dark" ? "text-brand-gold" : "text-brand-gold-accessible"}`}>
            Knowledge and light
          </span>
        </span>
      ) : null}
    </Link>
  );
}

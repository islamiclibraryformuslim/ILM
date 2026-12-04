import Link from "next/link";
import { ILMBrand } from "@/components/brand/ILMBrand";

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
    <Link
      href="/"
      onClick={onClick}
      className="interactive inline-flex items-center rounded-md"
      aria-label="ILM — Islamic Library for Muslim home"
    >
      <ILMBrand variant={compact ? "compact" : "full"} tone={tone} />
    </Link>
  );
}

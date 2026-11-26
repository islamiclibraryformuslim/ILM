import type { HTMLAttributes, ReactNode } from "react";
import { NoorArchitecture } from "@/components/visual/NoorArchitecture";

type CardTone = "surface" | "ivory" | "dark";

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  className?: string;
  tone?: CardTone;
}

const tones: Record<CardTone, string> = {
  surface: "border-brand-line bg-brand-surface text-brand-charcoal",
  ivory: "border-brand-line bg-brand-ivory text-brand-charcoal",
  dark: "border-brand-gold/25 bg-brand-forest text-brand-surface",
};

export function Card({ children, className = "", tone = "surface", ...rest }: CardProps) {
  return (
    <article
      {...rest}
      data-brand-surface={tone === "dark" ? "dark" : undefined}
      className={`relative overflow-hidden rounded-2xl border p-300 shadow-card ${tones[tone]} ${className}`}
    >
      <NoorArchitecture
        variant="card"
        className={`pointer-events-none absolute -right-400 -top-400 h-900 w-900 ${tone === "dark" ? "text-brand-gold/15" : "text-brand-gold/10"}`}
      />
      <div className="relative z-10">{children}</div>
    </article>
  );
}

import type { ReactNode } from "react";

export function ReadingPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <article className={`reading-copy relative mx-auto max-w-prose overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-300 shadow-card sm:p-500 ${className}`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-25 bg-brand-gold/70" />
      {children}
    </article>
  );
}

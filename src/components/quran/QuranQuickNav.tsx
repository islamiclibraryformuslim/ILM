import Link from "next/link";
import type { ReactNode } from "react";

type QuickNavItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
};

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-400 w-400" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 6.5c-2-1.9-4.8-2.2-8-.8v12.6c3.2-1.4 6-1.1 8 .8 2-1.9 4.8-2.2 8-.8V5.7c-3.2-1.4-6-1.1-8 .8Z" />
      <path d="M12 6.5v12.6" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-400 w-400" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-400 w-400" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

function PageIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-400 w-400" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-300 w-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

const items: readonly QuickNavItem[] = [
  { id: "surah", title: "Surah", description: "Navigate by Surah", href: "#browse-quran", icon: <BookIcon /> },
  { id: "ayah", title: "Ayah", description: "Jump to a verse", href: "#quran-navigation", icon: <ListIcon /> },
  { id: "juz", title: "Juz", description: "Navigate by Juz", href: "#quran-navigation", icon: <LayersIcon /> },
  { id: "page", title: "Page", description: "Navigate by Mushaf page", href: "#quran-navigation", icon: <PageIcon /> },
];

export function QuranQuickNav() {
  return (
    <nav aria-label="Quran navigation shortcuts" className="grid gap-300 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          data-quran-quick-nav={item.id}
          className="interactive group flex items-center gap-200 rounded-xl border border-[#e6d7bb] bg-[#fffdf7] px-300 py-200 shadow-card hover:border-brand-primary hover:shadow-floating"
        >
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg bg-[#eef3ee] text-brand-primary">
            {item.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.15rem] font-semibold leading-tight text-[#102d26]">{item.title}</span>
            <span className="mt-25 block text-caption-4 leading-snug text-[#5f675f]">{item.description}</span>
          </span>
          <span className="flex h-400 w-400 shrink-0 items-center justify-center rounded-full text-[#7a5b1f] transition-transform duration-300 ease-brand motion-safe:group-hover:translate-x-50">
            <ArrowIcon />
          </span>
        </Link>
      ))}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { HomeIcon, type HomeIconName } from "@/components/home/HomeIcon";
import { Logo } from "@/components/layout/Logo";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { ActionLink } from "@/components/ui/ActionLink";

export const primaryNavigation: readonly { href: string; label: string; icon: HomeIconName; ownedPaths: readonly string[] }[] = [
  { href: "/", label: "Home", icon: "home", ownedPaths: ["/"] },
  { href: "/quran", label: "Quran", icon: "quran", ownedPaths: ["/quran"] },
  { href: "/hadith", label: "Hadith", icon: "hadith", ownedPaths: ["/hadith"] },
  { href: "/teachings", label: "Teachings", icon: "teachings", ownedPaths: ["/teachings"] },
  { href: "/daily-life", label: "Daily Life", icon: "prayer", ownedPaths: ["/daily-life"] },
  {
    href: "/categories",
    label: "Categories",
    icon: "categories",
    ownedPaths: ["/categories", "/dua", "/concepts", "/myth-vs-fact", "/prophets", "/search", "/donate"],
  },
];

export function isNavigationActive(pathname: string, ownedPaths: readonly string[]) {
  return ownedPaths.some((path) => path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`));
}

function NavigationLinks({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary navigation">
      <ul className={mobile ? "grid gap-75" : "grid gap-50"}>
        {primaryNavigation.map((item) => {
          const active = isNavigationActive(pathname, item.ownedPaths);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`interactive flex items-center gap-200 rounded-xl border px-200 py-100 text-body-5 ${
                  active
                    ? "border-brand-gold/40 bg-brand-gold/15 text-brand-gold"
                    : "border-transparent text-brand-surface/75 hover:border-brand-surface/15 hover:bg-brand-surface/10 hover:text-brand-surface"
                }`}
              >
                <HomeIcon name={item.icon} className="h-300 w-300 shrink-0" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function GlobalSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col overflow-y-auto border-r border-brand-gold/20 bg-brand-forest px-200 py-300 text-brand-surface lg:flex" data-brand-surface="dark" aria-label="Application sidebar">
      <Logo tone="dark" />
      <p className="mt-500 text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Explore Noor</p>
      <div className="mt-200"><NavigationLinks /></div>
      <div className="mt-auto border-t border-brand-surface/15 pt-300">
        <Link href="/search" className="interactive flex items-center gap-200 rounded-xl px-200 py-100 text-body-5 text-brand-surface/75 hover:bg-brand-surface/10 hover:text-brand-gold">
          <HomeIcon name="search" className="h-300 w-300" /> Search the library
        </Link>
        <div className="mt-200 flex flex-wrap items-center justify-between gap-100">
          <LanguageSelector tone="dark" />
          <div className="flex items-center gap-200">
            <Link href="/dashboard" className="interactive text-button-sm text-brand-surface/75 hover:text-brand-gold">Dashboard</Link>
            <Link href="/login" className="interactive text-button-sm text-brand-surface/75 hover:text-brand-gold">Sign in</Link>
          </div>
        </div>
        <ActionLink href="/register" variant="gold" size="sm" className="mt-200 w-full">Get started</ActionLink>
      </div>
    </aside>
  );
}

export function MobileGlobalNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const panelNode = panel;

    function handleTab(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const focusable = Array.from(panelNode.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select:not([disabled])')).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      id="mobile-navigation-panel"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation"
      className="fixed inset-0 z-50 overflow-y-auto bg-brand-forest px-200 py-200 text-brand-surface lg:hidden"
      data-brand-surface="dark"
    >
      <img
        src="/images/home/hero-pattern.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.06]"
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-200">
          <Logo tone="dark" onClick={onClose} />
          <button type="button" aria-label="Close navigation" onClick={onClose} autoFocus className="interactive flex h-500 w-500 items-center justify-center rounded-md border border-brand-gold/50 text-brand-surface">
            <span className="relative block h-200 w-200" aria-hidden="true"><span className="absolute inset-x-0 top-1/2 h-25 rotate-45 bg-current" /><span className="absolute inset-x-0 top-1/2 h-25 -rotate-45 bg-current" /></span>
          </button>
        </div>
        <div className="mt-500"><NavigationLinks mobile onNavigate={onClose} /></div>
        <div className="mt-500 grid gap-200 border-t border-brand-surface/15 pt-300">
          <Link href="/search" onClick={onClose} className="interactive flex items-center gap-200 rounded-xl border border-brand-surface/20 px-200 py-100 text-body-5 text-brand-surface hover:bg-brand-surface/10">
            <HomeIcon name="search" className="h-300 w-300" /> Search the library
          </Link>
          <div className="flex flex-wrap items-center gap-200">
            <LanguageSelector tone="dark" />
            <Link href="/dashboard" onClick={onClose} className="text-button-sm text-brand-surface/75 hover:text-brand-gold">Dashboard</Link>
            <Link href="/login" onClick={onClose} className="text-button-sm text-brand-surface/75 hover:text-brand-gold">Sign in</Link>
          </div>
          <ActionLink href="/register" variant="gold" size="md" className="w-full" onClick={onClose}>Get started</ActionLink>
        </div>
      </div>
    </div>
  );
}

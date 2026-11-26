"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GlobalSidebar, MobileGlobalNavigation } from "@/components/layout/GlobalNavigation";
import { Logo } from "@/components/layout/Logo";

export function AppShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-brand-ivory lg:flex">
      <GlobalSidebar />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-700 items-center justify-between border-b border-brand-line bg-brand-ivory/95 px-200 backdrop-blur lg:hidden">
          <Logo />
          <button
            ref={triggerRef}
            type="button"
            aria-label="Open navigation"
            aria-controls={open ? "mobile-navigation-panel" : undefined}
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="interactive flex h-500 w-500 items-center justify-center rounded-md border border-brand-primary text-brand-primary"
          >
            <span className="relative block h-200 w-200" aria-hidden="true">
              <span className="absolute inset-x-0 top-50 h-25 bg-current" />
              <span className="absolute inset-x-0 bottom-50 h-25 bg-current" />
            </span>
          </button>
        </header>
        <MobileGlobalNavigation open={open} onClose={() => setOpen(false)} />
        <main id="main-content" className="min-h-[calc(100vh-64px)] lg:min-h-screen">
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}

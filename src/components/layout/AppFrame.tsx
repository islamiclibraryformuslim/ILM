import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-brand-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-400 focus:top-400 focus:z-50 focus:rounded-md focus:bg-brand-primary focus:px-200 focus:py-100 focus:text-button-sm focus:text-brand-surface"
        data-brand-surface="dark"
      >
        Skip to main content
      </a>
      <AppShell footer={<SiteFooter />}>{children}</AppShell>
    </div>
  );
}

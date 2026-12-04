import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { IlmArchitecture } from "@/components/visual/IlmArchitecture";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-ivory lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden overflow-hidden bg-brand-forest p-500 text-brand-surface lg:flex lg:flex-col" data-brand-surface="dark">
        <img
          src="/images/home/hero-pattern.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <IlmArchitecture variant="hero" className="pointer-events-none absolute -right-300 top-200 h-[70%] w-full text-brand-gold/15" preserveAspectRatio="xMidYMid slice" />
        <div className="relative">
          <Logo tone="dark" />
        </div>
        <div className="relative mt-auto max-w-[520px] pb-300">
          <p className="text-caption-3 uppercase tracking-[0.22em] text-brand-gold">ILM — Islamic Library for Muslim</p>
          <h2 className="mt-200 text-balance text-heading-2 text-brand-surface">Knowledge that illuminates life.</h2>
          <p className="mt-300 max-w-prose text-body-3 text-brand-surface/70">
            A calm, reference-first space for the Quran, authentic Hadith and everyday Islamic learning.
          </p>
          <div className="mt-400 flex flex-wrap gap-200 border-t border-brand-surface/15 pt-300">
            <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-surface/55">Source references</p>
            <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-surface/55">Qualified review</p>
            <p className="text-caption-3 uppercase tracking-[0.14em] text-brand-surface/55">Reading first</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex h-700 items-center justify-between border-b border-brand-line bg-brand-surface px-200 sm:px-300 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="interactive text-body-5 text-brand-muted hover:text-brand-primary">Back to home</Link>
        </header>
        <main id="main-content" className="flex flex-1 items-center justify-center px-200 py-600">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-300 shadow-floating sm:p-400">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-25 bg-brand-gold/70" />
            <div className="relative z-10">{children}</div>
          </div>
        </main>
        <Container className="pb-300 text-center text-caption-4 text-brand-muted">
          Foundation build. Demonstration content only.
        </Container>
      </div>
    </div>
  );
}

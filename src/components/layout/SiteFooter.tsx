import Link from "next/link";
import { HomeIcon, type HomeIconName } from "@/components/home/HomeIcon";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { contentModules } from "@/modules/navigation/catalog";

const values: { icon: HomeIconName; title: string; description: string }[] = [
  {
    icon: "knowledge",
    title: "Rooted in knowledge",
    description: "Every answer is grounded in clear references and structured study.",
  },
  {
    icon: "authentic",
    title: "Built on authenticity",
    description: "Content follows source, review and publication standards.",
  },
  {
    icon: "anywhere",
    title: "Made for everywhere",
    description: "A calm, fast experience on every screen and connection.",
  },
  {
    icon: "meaningful",
    title: "Designed for meaning",
    description: "Less noise, more room to read, reflect and return.",
  },
];

export function SiteFooter() {
  return (
    <footer id="about" className="relative scroll-mt-900 overflow-hidden bg-brand-forest text-brand-surface" data-brand-surface="dark">
      <img
        src="/images/home/hero-pattern.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-25 bg-brand-gold" />
      <Container className="relative">
        <div className="grid gap-300 border-b border-brand-surface/15 py-500 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.title} className="flex gap-200">
              <span className="inline-flex h-600 w-600 shrink-0 items-center justify-center rounded-full border border-brand-gold/40 text-brand-gold">
                <HomeIcon name={value.icon} className="h-300 w-300" />
              </span>
              <div>
                <h2 className="text-button-sm text-brand-surface">{value.title}</h2>
                <p className="mt-50 text-caption-4 leading-relaxed text-brand-surface/65">{value.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-500 py-600 md:grid-cols-4">
          <div>
            <Logo tone="dark" />
            <p className="mt-200 max-w-prose text-body-6 text-brand-surface/70">
              A reference driven Islamic knowledge library designed for clarity and long term learning.
            </p>
            <p className="mt-200 text-caption-4 uppercase tracking-[0.18em] text-brand-gold">Islamic Library for Muslim</p>
          </div>

          <nav aria-label="Module links">
            <h2 className="text-caption-3 uppercase text-brand-gold">Explore</h2>
            <ul className="mt-200 grid gap-100">
              {contentModules.map((module) => (
                <li key={module.slug}>
                  <Link href={module.href} className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">
                    {module.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account links">
            <h2 className="text-caption-3 uppercase text-brand-gold">Account</h2>
            <ul className="mt-200 grid gap-100">
              <li><Link href="/login" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Login</Link></li>
              <li><Link href="/register" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Create account</Link></li>
              <li><Link href="/dashboard" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Dashboard</Link></li>
              <li><Link href="/donate" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Support the project</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-caption-3 uppercase text-brand-gold">Legal</h2>
            <ul className="mt-200 grid gap-100">
              <li><Link href="/privacy" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Privacy policy</Link></li>
              <li><Link href="/terms" className="interactive text-body-6 text-brand-surface/70 hover:text-brand-gold">Terms of use</Link></li>
            </ul>
            <p className="mt-300 text-caption-4 text-brand-surface/65">
              Published religious material requires source, reference, license and qualified reviewer approval.
            </p>
          </div>
        </div>
      </Container>

      <div className="relative border-t border-brand-surface/15">
        <Container className="flex flex-col gap-200 py-300 text-caption-4 text-brand-surface/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-200">
            <LanguageSelector tone="dark" />
            <p>© {new Date().getFullYear()} ILM — Islamic Library for Muslim. Foundation build.</p>
          </div>
          <p>Demonstration content only. Not a public religious content release.</p>
        </Container>
      </div>
    </footer>
  );
}

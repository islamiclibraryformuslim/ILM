import Link from "next/link";
import { HomeFeatureCard } from "@/components/home/HomeFeatureCard";
import { HomeIcon } from "@/components/home/HomeIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Container } from "@/components/ui/Container";

const features = [
  {
    title: "The Holy Quran",
    description: "Read, listen and reflect with clear translations and verse by verse study.",
    href: "/quran",
    image: "/images/home/feature-quran.svg",
    tone: "dark" as const,
  },
  {
    title: "Hadith & Sunnah",
    description: "Authenticated narrations with context, grading and source references.",
    href: "/hadith",
    image: "/images/home/feature-hadith.svg",
    tone: "light" as const,
  },
  {
    title: "Prayer & Worship",
    description: "Prayer times, guidance and everyday acts of worship in one place.",
    href: "/daily-life",
    image: "/images/home/feature-prayer.svg",
    tone: "dark" as const,
  },
  {
    title: "Duas & Supplications",
    description: "Find the right words for every moment, with meaning and reference.",
    href: "/dua",
    image: "/images/home/feature-duas.svg",
    tone: "light" as const,
  },
  {
    title: "Hajj & Umrah",
    description: "Step by step guidance for the journey of a lifetime.",
    href: "/teachings",
    image: "/images/home/feature-hajj.svg",
    tone: "dark" as const,
  },
];

const quickLinks = [
  { label: "Explore Quran", href: "/quran" },
  { label: "Browse Hadith", href: "/hadith" },
  { label: "Prayer times", href: "/daily-life" },
  { label: "Duas", href: "/dua" },
];

export default function HomePage() {
  return (
    <>
      <section className="relative isolate min-h-[820px] overflow-hidden bg-brand-forest pb-800 pt-900 text-brand-surface lg:min-h-[860px] lg:pb-[128px] lg:pt-[152px]" data-brand-surface="dark">
        <img
          src="/images/home/hero-pattern.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="pointer-events-none absolute -left-40 top-60 h-[420px] w-[420px] rounded-full bg-brand-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-20 h-[520px] w-[520px] rounded-full bg-brand-primary/40 blur-3xl" />

        <Container className="relative">
          <div className="grid items-center gap-700 lg:grid-cols-[1.08fr_0.92fr] lg:gap-800">
            <div className="max-w-[660px]">
              <p className="inline-flex items-center gap-100 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-200 py-75 text-caption-3 uppercase tracking-[0.22em] text-brand-gold backdrop-blur">
                <span aria-hidden="true" className="h-50 w-50 rounded-full bg-brand-gold" />
                A timeless source, thoughtfully presented
              </p>

              <h1 className="mt-300 text-balance text-[clamp(3rem,7vw,5.25rem)] font-semibold leading-[0.94] tracking-[-0.055em] text-brand-surface">
                Knowledge that
                <span className="mt-50 block text-brand-gold">illuminates life.</span>
              </h1>

              <p className="mt-300 max-w-[560px] text-body-2 text-brand-surface/75 sm:text-body-3 sm:text-lg">
                Explore the Quran, authentic Hadith and the beauty of Islamic practice in a calm, considered
                space built for clarity and lasting understanding.
              </p>

              <div className="mt-500 flex flex-col gap-200 sm:flex-row">
                <ActionLink href="/quran" variant="gold" size="lg" className="px-300 py-100">
                  Start learning
                  <HomeIcon name="arrow" className="h-200 w-200" />
                </ActionLink>
                <ActionLink href="#explore" variant="onDark" size="lg" className="px-300 py-100">
                  Explore the library
                </ActionLink>
              </div>

              <div className="mt-600 grid max-w-[560px] grid-cols-2 gap-x-400 gap-y-100 border-t border-brand-surface/15 pt-300">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group inline-flex items-center justify-between gap-200 border-b border-brand-surface/20 pb-75 text-body-6 text-brand-surface/80 transition-colors duration-300 ease-brand hover:border-brand-gold hover:text-brand-gold"
                  >
                    <span>{link.label}</span>
                    <HomeIcon name="arrow" className="h-300 w-300 transition-transform duration-300 ease-brand motion-safe:group-hover:translate-x-50" />
                  </Link>
                ))}
              </div>
            </div>

            <figure className="relative mx-auto w-full max-w-[460px] lg:max-w-[520px]">
              <div className="arch-panel relative aspect-[4/5] overflow-hidden border border-brand-gold/40 bg-brand-primary shadow-floating">
                <img
                  src="/images/home/hero-makkah.svg"
                  alt="Illustration of the Kaaba inside Masjid al-Haram in Makkah"
                  width={600}
                  height={750}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-200 rounded-[inherit] border border-brand-gold/25" />
              </div>
              <p className="absolute right-200 top-200 hidden items-center gap-75 rounded-full border border-brand-gold/30 bg-brand-forest/70 px-200 py-50 text-caption-4 uppercase tracking-[0.16em] text-brand-gold backdrop-blur sm:inline-flex">
                <span aria-hidden="true" className="h-50 w-50 rounded-full bg-brand-gold" />
                21.4225° N, 39.8262° E
              </p>
              <figcaption className="absolute -bottom-100 left-1/2 w-[88%] -translate-x-1/2 rounded-2xl border border-brand-gold/30 bg-brand-ivory p-200 text-brand-forest shadow-floating">
                <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold-accessible">Makkah al-Mukarramah</p>
                <p className="mt-50 text-heading-6">Al-Masjid al-Haram</p>
                <p className="mt-50 text-caption-4 text-brand-muted">The house of Allah and the direction of every prayer.</p>
              </figcaption>
            </figure>
          </div>
        </Container>

        <img
          src="/images/home/hero-transition.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[72px] w-full sm:h-[110px]"
        />
      </section>

      <section id="explore" aria-labelledby="explore-heading" className="relative scroll-mt-900 overflow-hidden bg-brand-ivory py-800 lg:py-900">
        <Container>
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-caption-3 uppercase tracking-[0.22em] text-brand-gold-accessible">Explore the library</p>
            <h2 id="explore-heading" className="mt-200 text-balance text-heading-2 text-brand-forest sm:text-heading-1">
              A quieter way to learn.
            </h2>
            <img
              src="/images/home/divider-mosque.svg"
              alt=""
              aria-hidden="true"
              className="mx-auto mt-200 h-[52px] w-[220px]"
            />
            <p className="mx-auto mt-200 max-w-[620px] text-body-3 text-brand-muted">
              Clear, authentic and beautifully organized. Move from curiosity to understanding with sources you can trust.
            </p>
          </div>

          <div className="mt-700 grid gap-300 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:gap-200">
            {features.map((feature) => (
              <HomeFeatureCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                href={feature.href}
                image={feature.image}
                tone={feature.tone}
              />
            ))}
          </div>
        </Container>
      </section>

      <div aria-hidden="true" className="relative h-[220px] overflow-hidden sm:h-[280px] lg:h-[340px]">
        <img
          src="/images/home/landscape-mosques.svg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-brand-forest/10" />
        <div className="absolute inset-x-0 top-0 h-25 bg-brand-gold/60" />
      </div>
    </>
  );
}

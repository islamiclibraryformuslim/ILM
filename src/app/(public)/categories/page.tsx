import type { Metadata } from "next";
import Link from "next/link";
import { HomeIcon, type HomeIconName } from "@/components/home/HomeIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Noor's existing study modules and library tools by purpose.",
};

const groups: {
  title: string;
  description: string;
  icon: HomeIconName;
  links: { label: string; description: string; href: string; icon: HomeIconName }[];
}[] = [
  {
    title: "Sacred sources",
    description: "Begin with the Quran and authentic Hadith.",
    icon: "quran",
    links: [
      { label: "The Quran", description: "Surah navigation, translations and references.", href: "/quran", icon: "quran" },
      { label: "Hadith Collections", description: "Narrations with grading and source provenance.", href: "/hadith", icon: "hadith" },
    ],
  },
  {
    title: "Learning and character",
    description: "Build understanding through the Sunnah, fundamentals and Prophetic stories.",
    icon: "knowledge",
    links: [
      { label: "Prophet's Teachings", description: "Sunnah, character, mercy and social conduct.", href: "/teachings", icon: "teachings" },
      { label: "Islamic Fundamentals", description: "Tawheed, Iman, Islam, Ihsan and worship.", href: "/concepts", icon: "knowledge" },
      { label: "Stories of the Prophets", description: "Lessons and history grounded in evidence.", href: "/prophets", icon: "authentic" },
    ],
  },
  {
    title: "Everyday practice",
    description: "Guidance for daily conduct, supplication and remembrance.",
    icon: "prayer",
    links: [
      { label: "Daily Life Guidance", description: "Family, work, cleanliness and personal conduct.", href: "/daily-life", icon: "prayer" },
      { label: "Dua and Remembrance", description: "Supplications with meaning and references.", href: "/dua", icon: "duas" },
    ],
  },
  {
    title: "Clarity and discovery",
    description: "Check common questions, search the library or support the build.",
    icon: "authentic",
    links: [
      { label: "Myth vs Fact", description: "Clarifications grounded in evidence.", href: "/myth-vs-fact", icon: "authentic" },
      { label: "Search the library", description: "Search the demonstration records.", href: "/search", icon: "search" },
      { label: "Support the project", description: "Read the current support status.", href: "/donate", icon: "meaningful" },
    ],
  },
];

export default function CategoriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Categories"
        title="Find a path through the library."
        description="Browse the existing Noor modules and tools by the kind of learning you want to do. The primary navigation remains the fastest route to the core areas."
        breadcrumbs={[{ label: "Categories" }]}
        icon={<HomeIcon name="categories" className="h-500 w-500" />}
        actions={<ActionLink href="/search" variant="gold" size="md">Search all content</ActionLink>}
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div className="grid gap-300 md:grid-cols-2">
            {groups.map((group) => (
              <Card key={group.title} className="h-full">
                <div className="flex items-start gap-200">
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-state-hover text-brand-primary">
                    <HomeIcon name={group.icon} className="h-300 w-300" />
                  </span>
                  <div>
                    <h2 className="text-heading-6 text-brand-forest">{group.title}</h2>
                    <p className="mt-50 text-body-6 text-brand-muted">{group.description}</p>
                  </div>
                </div>
                <ul className="mt-300 grid gap-100">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="interactive group flex items-start gap-200 rounded-xl border border-brand-line px-200 py-100 hover:border-brand-primary hover:bg-state-hover"
                      >
                        <HomeIcon name={link.icon} className="mt-25 h-200 w-200 shrink-0 text-brand-primary" />
                        <span className="min-w-0">
                          <span className="block text-body-5 text-brand-forest group-hover:text-brand-primary-dark">{link.label}</span>
                          <span className="mt-25 block text-caption-2 text-brand-muted">{link.description}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          <Card tone="dark" className="mt-400">
            <div className="flex flex-col gap-300 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold">Need a different route?</p>
                <h2 className="mt-100 text-heading-5 text-brand-surface">Start with a question or a topic.</h2>
                <p className="mt-100 max-w-prose text-body-6 text-brand-surface/70">
                  Search is limited to demonstration records in this foundation build, but it shows how the library will be navigated.
                </p>
              </div>
              <ActionLink href="/search" variant="gold" size="md" className="shrink-0">Open search</ActionLink>
            </div>
          </Card>
        </Container>
      </section>
    </>
  );
}

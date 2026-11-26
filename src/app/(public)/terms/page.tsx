import type { Metadata } from "next";
import { HomeIcon } from "@/components/home/HomeIcon";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { ReadingPanel } from "@/components/ui/ReadingPanel";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using the Noor-e-Islam foundation build and its demonstration content.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal"
        title="Terms of use"
        description="Terms for using the Noor-e-Islam foundation build and its demonstration content."
        breadcrumbs={[{ label: "Terms" }]}
        icon={<HomeIcon name="authentic" className="h-500 w-500" />}
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <ReadingPanel>
            <p className="text-body-3 text-brand-muted">
              This site is a foundation build for an Islamic knowledge library. It is provided to demonstrate information architecture, design and content governance. It is not yet a public religious reference.
            </p>
            <h2>Content limitations</h2>
            <p>
              All current content records are demonstration only. Do not treat them as Quranic text, Hadith, translations, authenticity grades or scholarly approvals.
            </p>
            <h2>Acceptable use</h2>
            <ul>
              <li>Use the site for learning about the planned platform and its structure.</li>
              <li>Do not attempt to access protected administrative functions without authorization.</li>
              <li>Do not submit religious claims as demonstration records.</li>
              <li>Do not use correction submissions for spam or abusive content.</li>
            </ul>
            <h2>Changes</h2>
            <p>
              Features and policies may change while the platform remains in foundation status. Published religious content will require licensing, qualified review and a separate public notice.
            </p>
          </ReadingPanel>
        </Container>
      </section>
    </>
  );
}

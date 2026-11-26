import type { Metadata } from "next";
import { HomeIcon } from "@/components/home/HomeIcon";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { ReadingPanel } from "@/components/ui/ReadingPanel";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Noor-e-Islam handles account details, search queries and demonstration content.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal"
        title="Privacy policy"
        description="How account details, search queries and demonstration content are handled in this foundation build."
        breadcrumbs={[{ label: "Privacy" }]}
        icon={<HomeIcon name="authentic" className="h-500 w-500" />}
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <ReadingPanel>
            <p className="text-body-3 text-brand-muted">
              This foundation build does not publish religious content or process payments. Account creation stores an email address, an optional display name and a password hash for authentication.
            </p>
            <h2>Information we store</h2>
            <ul>
              <li>Account email, optional display name and password hash.</li>
              <li>Role assignments and audit records for editorial actions.</li>
              <li>Correction submissions and their resolution notes.</li>
              <li>Search terms sent to the server for demonstration search.</li>
            </ul>
            <h2>How we handle it</h2>
            <p>
              Passwords are hashed with bcrypt. Sensitive values are not returned by public APIs. Audit records store hashed IP details rather than plain addresses. No card data is collected.
            </p>
            <h2>Demonstration content</h2>
            <p>
              Current content records are labelled as demonstration only. They are not presented as verified Quranic text, Hadith, translations or authenticity grades.
            </p>
            <h2>Your choices</h2>
            <p>
              Reading public pages does not require an account. Account deletion and data export workflows are planned but not yet available in this foundation build.
            </p>
          </ReadingPanel>
        </Container>
      </section>
    </>
  );
}

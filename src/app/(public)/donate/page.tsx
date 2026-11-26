import type { Metadata } from "next";
import { DemoNotice } from "@/components/content/DemoNotice";
import { HomeIcon } from "@/components/home/HomeIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Support Noor-e-Islam",
  description: "Donation architecture is prepared but payments are disabled until a compliant provider is configured.",
};

export default function DonatePage() {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Support the project"
        description="The donation module is intentionally inactive in this foundation build. No payment provider is configured and no card data is collected."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Support" }]}
        icon={<HomeIcon name="meaningful" className="h-500 w-500" />}
        aside={
          <div className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[320px]">
            <Badge tone="onDark">Payments disabled</Badge>
            <p className="mt-200 text-body-6 text-brand-surface/75">
              The page documents the intended safeguards without collecting donations or payment details.
            </p>
          </div>
        }
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div className="grid items-start gap-300 lg:grid-cols-2">
            <DemoNotice />
            <Card tone="ivory">
              <h2 className="text-heading-6 text-brand-forest">Planned safeguards</h2>
              <ul className="mt-300 grid gap-100 text-body-6 text-brand-muted">
                <li>External payment provider with signed webhooks</li>
                <li>Idempotent donation event processing</li>
                <li>No card numbers or security codes stored in the platform database</li>
                <li>Donation permissions separated from content permissions</li>
              </ul>
              <div className="mt-400 flex flex-wrap gap-200">
                <ActionLink href="/" variant="secondary" size="sm">Return home</ActionLink>
                <ActionLink href="/categories" variant="primary" size="sm">Browse categories</ActionLink>
              </div>
            </Card>
          </div>
        </Container>
      </section>
    </>
  );
}

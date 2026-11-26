import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HomeIcon } from "@/components/home/HomeIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { hasPermission, PERMISSIONS } from "@/modules/auth/rbac";
import { requireUserWithFreshRoles } from "@/server/security/require-user";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administration",
  description: "Role protected administration foundation for Noor-e-Islam.",
};

const adminSections = [
  "Overview",
  "Content Management",
  "Quran Management",
  "Hadith Management",
  "Translation Management",
  "Source Management",
  "License Management",
  "Reference Management",
  "Review Queue",
  "Corrections",
  "Users and Roles",
  "Audit Logs",
  "Analytics",
  "Settings",
];

export default async function AdminPage() {
  const user = await requireUserWithFreshRoles();

  if (!hasPermission(user.roles, PERMISSIONS.USER_MANAGE)) {
    redirect("/dashboard");
  }

  return (
    <>
      <PageHero
        compact
        eyebrow="Administration"
        title="Administration dashboard"
        description="Server side role checks are active. This page is a protected shell. Content editing, publishing, review, donation and audit interfaces are not yet implemented."
        breadcrumbs={[{ label: "Administration" }]}
        icon={<HomeIcon name="authentic" className="h-500 w-500" />}
        aside={
          <div className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[300px]">
            <Badge tone="onDark">Foundation only</Badge>
            <p className="mt-200 text-caption-3 uppercase tracking-[0.16em] text-brand-surface/55">Access</p>
            <p className="mt-50 text-body-5 text-brand-surface">Role protected</p>
          </div>
        }
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div className="grid gap-200 sm:grid-cols-2 lg:grid-cols-4">
            {adminSections.map((section) => (
              <Card key={section}>
                <h2 className="text-title-3 text-brand-forest">{section}</h2>
                <p className="mt-100 text-caption-3 uppercase text-brand-muted">Planned</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

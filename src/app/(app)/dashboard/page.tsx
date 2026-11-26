import type { Metadata } from "next";
import { HomeIcon } from "@/components/home/HomeIcon";
import { ActionLink } from "@/components/ui/ActionLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { hasPermission, PERMISSIONS } from "@/modules/auth/rbac";
import { requireUserWithFreshRoles } from "@/server/security/require-user";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Personal reading dashboard for registered Noor-e-Islam users.",
};

export default async function DashboardPage() {
  const user = await requireUserWithFreshRoles();
  const canAccessAdmin =
    hasPermission(user.roles, PERMISSIONS.USER_MANAGE) ||
    hasPermission(user.roles, PERMISSIONS.CONTENT_UPDATE) ||
    hasPermission(user.roles, PERMISSIONS.CORRECTION_REVIEW);

  return (
    <>
      <PageHero
        compact
        eyebrow="Account"
        title="Your learning dashboard"
        description={`Signed in as ${user.email}. Bookmarks, reading lists and language preferences will appear here as the foundation build expands.`}
        breadcrumbs={[{ label: "Dashboard" }]}
        icon={<HomeIcon name="knowledge" className="h-500 w-500" />}
        actions={canAccessAdmin ? <ActionLink href="/admin" variant="gold" size="md">Open administration</ActionLink> : undefined}
        aside={
          <div className="w-full rounded-2xl border border-brand-gold/30 bg-brand-surface/10 p-300 backdrop-blur lg:w-[300px]">
            <Badge tone="onDark">Registered account</Badge>
            <p className="mt-200 text-caption-3 uppercase tracking-[0.16em] text-brand-surface/55">Roles</p>
            <p className="mt-50 text-body-5 text-brand-surface">{user.roles.join(", ") || "Registered User"}</p>
          </div>
        }
      />

      <section className="bg-brand-ivory py-700 lg:py-800">
        <Container>
          <div className="grid gap-200 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <h2 className="text-title-3 text-brand-forest">Bookmarks</h2>
              <p className="mt-100 text-body-6 text-brand-muted">Ownership checks and unique constraints are defined in the database. Interface management is not yet implemented.</p>
            </Card>
            <Card>
              <h2 className="text-title-3 text-brand-forest">Reading lists</h2>
              <p className="mt-100 text-body-6 text-brand-muted">Personal reading list entities are prepared for future implementation.</p>
            </Card>
            <Card>
              <h2 className="text-title-3 text-brand-forest">Language preferences</h2>
              <p className="mt-100 text-body-6 text-brand-muted">Locale definitions and right to left rules are in place. Preference persistence is not yet implemented.</p>
            </Card>
          </div>

          <div className="mt-400 flex flex-wrap gap-200">
            <ActionLink href="/" variant="secondary" size="sm">Return to library</ActionLink>
            {canAccessAdmin ? <ActionLink href="/admin" variant="primary" size="sm">Administration dashboard</ActionLink> : null}
          </div>
        </Container>
      </section>
    </>
  );
}

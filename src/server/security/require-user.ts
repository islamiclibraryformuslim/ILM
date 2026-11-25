import type { Session } from "next-auth";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { resolveActiveActor, type ActiveActor } from "@/server/security/account-status";

export type PageActor = Session["user"] & ActiveActor;

export interface PageGuardDependencies {
  getSession: () => Promise<Session | null>;
  resolveActor: (userId: string) => Promise<ActiveActor | null>;
}

const defaultPageGuardDependencies: PageGuardDependencies = {
  getSession: async () => auth(),
  resolveActor: async (userId) => resolveActiveActor(userId),
};

export async function resolvePageActor(
  deps: PageGuardDependencies = defaultPageGuardDependencies,
): Promise<PageActor | null> {
  const session = await deps.getSession();
  if (!session?.user?.id) {
    return null;
  }

  const actor = await deps.resolveActor(session.user.id);
  if (!actor) {
    return null;
  }

  return { ...session.user, ...actor };
}

export async function requireUser(
  deps: PageGuardDependencies = defaultPageGuardDependencies,
): Promise<PageActor> {
  const actor = await resolvePageActor(deps);
  if (!actor) {
    redirect("/login");
  }
  return actor;
}

export async function requireUserWithFreshRoles(
  deps: PageGuardDependencies = defaultPageGuardDependencies,
): Promise<PageActor> {
  return requireUser(deps);
}

import type { Session } from "next-auth";
import { auth } from "@/lib/auth/auth";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors/app-error";
import { assertPermission, permissionsForRoles, type Permission } from "@/modules/auth/rbac";
import type { Role } from "@/modules/auth/roles";
import { resolveActiveActor, type ActiveActor } from "@/server/security/account-status";

export interface ApiActor {
  id: string;
  email: string;
  name: string;
  roles: Role[];
  permissions: Set<Permission>;
}

export interface ApiActorDependencies {
  getSession: () => Promise<Session | null>;
  resolveActor: (userId: string) => Promise<ActiveActor | null>;
}

const defaultApiActorDependencies: ApiActorDependencies = {
  getSession: async () => auth(),
  resolveActor: async (userId) => resolveActiveActor(userId),
};

export async function getApiActor(
  deps: ApiActorDependencies = defaultApiActorDependencies,
): Promise<ApiActor | null> {
  const session = await deps.getSession();
  if (!session?.user?.id) {
    return null;
  }

  const actor = await deps.resolveActor(session.user.id);
  if (!actor) {
    return null;
  }

  return {
    ...actor,
    permissions: permissionsForRoles(actor.roles),
  };
}

export async function requireApiActor(
  deps: ApiActorDependencies = defaultApiActorDependencies,
): Promise<ApiActor> {
  const actor = await getApiActor(deps);
  if (!actor) {
    throw new UnauthorizedError();
  }
  return actor;
}

export async function requireApiPermission(
  permission: Permission,
  deps: ApiActorDependencies = defaultApiActorDependencies,
): Promise<ApiActor> {
  const actor = await requireApiActor(deps);
  assertPermission(actor.roles, permission);
  return actor;
}

export async function requireApiRole(
  role: Role,
  deps: ApiActorDependencies = defaultApiActorDependencies,
): Promise<ApiActor> {
  const actor = await requireApiActor(deps);
  if (!actor.roles.includes(role)) {
    throw new ForbiddenError("Access denied");
  }
  return actor;
}

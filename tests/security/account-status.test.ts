import type { Session } from "next-auth";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors/app-error";
import { PERMISSIONS } from "@/modules/auth/rbac";
import { ROLES } from "@/modules/auth/roles";
import {
  resolveActiveActor,
  type AccountStatusRecord,
  type ActiveActorLookup,
} from "@/server/security/account-status";
import {
  getApiActor,
  requireApiActor,
  requireApiPermission,
  requireApiRole,
  type ApiActorDependencies,
} from "@/server/security/authorization";
import {
  requireUser,
  requireUserWithFreshRoles,
  resolvePageActor,
  type PageGuardDependencies,
} from "@/server/security/require-user";

vi.mock("@/lib/auth/auth", () => ({
  auth: vi.fn(async () => null),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

type GuardDependencies = PageGuardDependencies & ApiActorDependencies;

function makeUser(overrides: Partial<AccountStatusRecord> = {}): AccountStatusRecord {
  return {
    id: "user-1",
    email: "user@example.com",
    name: "User One",
    isActive: true,
    isSuspended: false,
    roles: [{ role: { name: ROLES.REGISTERED_USER } }],
    ...overrides,
  };
}

function makeLookup(user: AccountStatusRecord | null): ActiveActorLookup {
  return {
    findUserById: vi.fn(async () => user),
  };
}

function makeSession(userId: string | null): Session | null {
  if (!userId) {
    return null;
  }

  return {
    expires: "2099-01-01T00:00:00.000Z",
    user: {
      id: userId,
      email: "stale@example.com",
      name: "Stale Name",
      roles: [ROLES.SUPER_ADMINISTRATOR],
    },
  };
}

function makeDeps(user: AccountStatusRecord | null, sessionUserId: string | null = "user-1"): GuardDependencies {
  const lookup = makeLookup(user);
  return {
    getSession: async () => makeSession(sessionUserId),
    resolveActor: async (userId) => resolveActiveActor(userId, lookup),
  };
}

describe("account status enforcement", () => {
  beforeEach(() => {
    vi.mocked(redirect).mockClear();
  });

  it("resolves an active user with database-current roles", async () => {
    const actor = await resolveActiveActor(
      "user-1",
      makeLookup(makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] })),
    );

    expect(actor).toEqual({
      id: "user-1",
      email: "user@example.com",
      name: "User One",
      roles: [ROLES.ADMINISTRATOR],
    });
  });

  it("denies suspended, inactive, and missing accounts", async () => {
    expect(await resolveActiveActor("user-1", makeLookup(makeUser({ isSuspended: true })))).toBeNull();
    expect(await resolveActiveActor("user-1", makeLookup(makeUser({ isActive: false })))).toBeNull();
    expect(await resolveActiveActor("user-1", makeLookup(null))).toBeNull();
  });

  it("uses database identity and roles for active page actors", async () => {
    const actor = await resolvePageActor(
      makeDeps(makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] })),
    );

    expect(actor).toMatchObject({
      id: "user-1",
      email: "user@example.com",
      name: "User One",
      roles: [ROLES.ADMINISTRATOR],
    });
    expect(actor?.email).not.toBe("stale@example.com");
  });

  it("denies protected pages for suspended, inactive, and unauthenticated sessions", async () => {
    expect(await resolvePageActor(makeDeps(makeUser({ isSuspended: true })))).toBeNull();
    expect(await resolvePageActor(makeDeps(makeUser({ isActive: false })))).toBeNull();
    expect(await resolvePageActor(makeDeps(makeUser(), null))).toBeNull();
  });

  it("redirects denied page access to the generic login route", async () => {
    await expect(requireUser(makeDeps(makeUser({ isSuspended: true })))).rejects.toThrow(
      "NEXT_REDIRECT:/login",
    );
    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("allows active administrative page actors to keep fresh permissions", async () => {
    const actor = await requireUserWithFreshRoles(
      makeDeps(makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] })),
    );

    expect(actor.roles).toEqual([ROLES.ADMINISTRATOR]);
    expect(actor.roles).not.toContain(ROLES.SUPER_ADMINISTRATOR);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("removes existing page and API access after suspension", async () => {
    const user = makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] });
    const deps = makeDeps(user);

    expect(await resolvePageActor(deps)).not.toBeNull();
    expect(await getApiActor(deps)).not.toBeNull();

    user.isSuspended = true;

    expect(await resolvePageActor(deps)).toBeNull();
    expect(await getApiActor(deps)).toBeNull();
  });

  it("builds API actor permissions from database-current roles", async () => {
    const actor = await getApiActor(
      makeDeps(makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] })),
    );

    expect(actor?.id).toBe("user-1");
    expect(actor?.roles).toEqual([ROLES.ADMINISTRATOR]);
    expect(actor?.permissions.has(PERMISSIONS.USER_MANAGE)).toBe(true);
  });

  it("denies protected APIs for suspended, inactive, and unauthenticated sessions", async () => {
    await expect(getApiActor(makeDeps(makeUser({ isSuspended: true })))).resolves.toBeNull();
    await expect(getApiActor(makeDeps(makeUser({ isActive: false })))).resolves.toBeNull();
    await expect(getApiActor(makeDeps(makeUser(), null))).resolves.toBeNull();
    await expect(
      requireApiActor(makeDeps(makeUser({ isSuspended: true }))),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("enforces administrative permission boundaries for active accounts only", async () => {
    const adminDeps = makeDeps(makeUser({ roles: [{ role: { name: ROLES.ADMINISTRATOR } }] }));
    await expect(requireApiPermission(PERMISSIONS.USER_MANAGE, adminDeps)).resolves.toMatchObject({
      id: "user-1",
    });
    await expect(requireApiRole(ROLES.ADMINISTRATOR, adminDeps)).resolves.toMatchObject({
      id: "user-1",
    });

    const suspendedAdminDeps = makeDeps(
      makeUser({ isSuspended: true, roles: [{ role: { name: ROLES.ADMINISTRATOR } }] }),
    );
    await expect(
      requireApiPermission(PERMISSIONS.USER_MANAGE, suspendedAdminDeps),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    const inactiveAdminDeps = makeDeps(
      makeUser({ isActive: false, roles: [{ role: { name: ROLES.ADMINISTRATOR } }] }),
    );
    await expect(requireApiRole(ROLES.ADMINISTRATOR, inactiveAdminDeps)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );

    await expect(
      requireApiPermission(PERMISSIONS.USER_MANAGE, makeDeps(makeUser())),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});

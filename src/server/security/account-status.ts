import { prisma } from "@/lib/db/prisma";
import type { Role } from "@/modules/auth/roles";

export interface ActiveActor {
  id: string;
  email: string;
  name: string;
  roles: Role[];
}

export interface AccountStatusRecord {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  isSuspended: boolean;
  roles: Array<{ role: { name: string } }>;
}

export interface ActiveActorLookup {
  findUserById(userId: string): Promise<AccountStatusRecord | null>;
}

const defaultActiveActorLookup: ActiveActorLookup = {
  async findUserById(userId) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        isSuspended: true,
        roles: {
          where: {
            revokedAt: null,
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
          select: { role: { select: { name: true } } },
        },
      },
    });
  },
};

export async function resolveActiveActor(
  userId: string,
  lookup: ActiveActorLookup = defaultActiveActorLookup,
): Promise<ActiveActor | null> {
  const user = await lookup.findUserById(userId);
  if (!user || !user.isActive || user.isSuspended) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.email,
    roles: user.roles.map((assignment) => assignment.role.name as Role),
  };
}

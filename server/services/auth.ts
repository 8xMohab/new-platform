import { and, eq } from 'drizzle-orm'
import type { Permission } from '#shared/permissions'
import { allPermissions } from '#shared/permissions'
import type { AuthUser, LoginChannel } from '#shared/types/auth'
import { getDb } from '../db'
import { roles, users } from '../db/schema'

type RoleRow = typeof roles.$inferSelect
type UserRow = typeof users.$inferSelect

interface UserWithRole {
  user: UserRow
  role: RoleRow | null
}

function permissionColumn(permission: Permission): string {
  return permission.replace(/_([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  )
}

export function getRolePermissions(role: RoleRow | null): Permission[] {
  if (!role) {
    return []
  }

  const values = role as Record<string, unknown>

  return allPermissions.filter(
    (permission) => values[permissionColumn(permission)] === true,
  )
}

function toAuthUser({ user, role }: UserWithRole): AuthUser {
  return {
    id: user.id,
    staff: user.staff,
    isRoot: user.isRoot,
    status: user.status,
    registrationStatus: user.registrationStatus,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    availablePoints: user.availablePoints,
    role: role ? { id: role.id, label: role.label, level: role.level } : null,
    permissions: getRolePermissions(role),
  }
}

function baseQuery() {
  return getDb()
    .select({ user: users, role: roles })
    .from(users)
    .leftJoin(roles, eq(users.roleId, roles.id))
}

export async function findLoginUser(
  channel: LoginChannel,
  identifier: string,
): Promise<AuthUser | null> {
  const condition =
    channel === 'email'
      ? and(eq(users.email, identifier), eq(users.staff, true))
      : and(eq(users.phone, identifier), eq(users.staff, false))

  const [row] = await baseQuery().where(condition).limit(1)

  return row ? toAuthUser(row) : null
}

export async function findAuthUserById(
  userId: string,
): Promise<AuthUser | null> {
  const [row] = await baseQuery().where(eq(users.id, userId)).limit(1)

  return row ? toAuthUser(row) : null
}

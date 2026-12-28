import { and, eq } from 'drizzle-orm'
import {
  allPermissions,
  permissionColumnKey,
  type Permission,
} from '#shared/permissions'
import type { AuthUser, LoginChannel } from '#shared/types/auth'
import { getDb } from '../db'
import { media, roles, users } from '../db/schema'
import { buildMediaUrl } from '../utils/r2'

type RoleRow = typeof roles.$inferSelect
type UserRow = typeof users.$inferSelect
type MediaRow = typeof media.$inferSelect

interface UserWithRole {
  user: UserRow
  role: RoleRow | null
  avatarMedia: MediaRow | null
}

export function getRolePermissions(role: RoleRow | null): Permission[] {
  if (!role) {
    return []
  }

  const values = role as Record<string, unknown>

  return allPermissions.filter(
    (permission) => values[permissionColumnKey(permission)] === true,
  )
}

function toAuthUser({ user, role, avatarMedia }: UserWithRole): AuthUser {
  return {
    id: user.id,
    staff: user.staff,
    isRoot: user.isRoot,
    status: user.status,
    registrationStatus: user.registrationStatus,
    fullName: user.fullName,
    email: user.staff ? user.email : null,
    phone: user.phone,
    avatarUrl: avatarMedia ? buildMediaUrl(avatarMedia.key) : user.avatarUrl,
    avatarAlt: avatarMedia?.alt ?? null,
    availablePoints: user.availablePoints,
    authVersion: user.authVersion,
    role: role ? { id: role.id, label: role.label, level: role.level } : null,
    permissions: getRolePermissions(role),
  }
}

function baseQuery() {
  return getDb()
    .select({ user: users, role: roles, avatarMedia: media })
    .from(users)
    .leftJoin(roles, eq(users.roleId, roles.id))
    .leftJoin(media, eq(users.avatarMediaId, media.id))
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

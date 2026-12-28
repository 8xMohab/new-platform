import type { H3Event } from 'h3'
import type { Permission } from '#shared/permissions'
import type { AuthUser } from '#shared/types/auth'
import { findAuthUserById } from '../services/auth'

/** Ordinary permissions belong to active staff accounts; root bypasses them. */
export function hasPermission(
  user: Pick<AuthUser, 'isRoot' | 'staff' | 'permissions'>,
  permission: Permission,
): boolean {
  return user.isRoot || (user.staff && user.permissions.includes(permission))
}

export function assertPermission(
  user: Pick<AuthUser, 'isRoot' | 'staff' | 'permissions'>,
  permission: Permission,
): void {
  if (!hasPermission(user, permission)) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }
}

export async function getOptionalAuthUser(
  event: H3Event,
): Promise<AuthUser | null> {
  const session = await getUserSession(event)

  if (!session.user) {
    return null
  }

  const user = await findAuthUserById(session.user.id)

  if (
    !user ||
    user.status !== 'active' ||
    (session.user.authVersion ?? 0) !== user.authVersion
  ) {
    await clearUserSession(event)
    return null
  }

  return user
}

export async function requireAuth(event: H3Event): Promise<AuthUser> {
  const user = await getOptionalAuthUser(event)

  if (!user) {
    throwApiError(401, 'AUTH_REQUIRED')
  }

  return user
}

export async function requireStaff(event: H3Event): Promise<AuthUser> {
  const user = await requireAuth(event)

  if (!user.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  return user
}

export async function requirePermission(
  event: H3Event,
  permission: Permission,
): Promise<AuthUser> {
  const user = await requireAuth(event)

  // Ordinary permissions are assigned to staff accounts through roles; a
  // customer account must never gain admin API access through stray role data.
  assertPermission(user, permission)

  return user
}

/** Reloads the current user and refreshes the sealed session after profile mutations. */
export async function refreshSessionUser(
  event: H3Event,
  userId: string,
): Promise<AuthUser | null> {
  const user = await findAuthUserById(userId)

  if (!user) {
    return null
  }

  await setUserSession(event, { user })

  return user
}

export async function requireAnyPermission(
  event: H3Event,
  permissions: Permission[],
): Promise<AuthUser> {
  const user = await requireAuth(event)

  if (!permissions.some((permission) => hasPermission(user, permission))) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  return user
}

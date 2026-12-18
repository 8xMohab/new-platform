import type { H3Event } from 'h3'
import type { Permission } from '#shared/permissions'
import type { AuthUser } from '#shared/types/auth'
import { findAuthUserById } from '../services/auth'

export async function getOptionalAuthUser(
  event: H3Event,
): Promise<AuthUser | null> {
  const session = await getUserSession(event)

  if (!session.user) {
    return null
  }

  const user = await findAuthUserById(session.user.id)

  if (!user || user.status !== 'active') {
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

export async function requirePermission(
  event: H3Event,
  permission: Permission,
): Promise<AuthUser> {
  const user = await requireAuth(event)

  if (user.isRoot || user.permissions.includes(permission)) {
    return user
  }

  throwApiError(403, 'AUTH_FORBIDDEN')
}

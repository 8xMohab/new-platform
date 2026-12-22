import { and, eq, ne } from 'drizzle-orm'
import type { AuthUser, LoginChannel } from '#shared/types/auth'
import type { UserProfile } from '#shared/types/profile'
import {
  normalizeProfileIdentifier,
  type UpdateProfileInput,
} from '#shared/validation/profile'
import { getDb } from '../db'
import { media, roles, users } from '../db/schema'
import { isUniqueViolation } from '../utils/db-error'
import { buildMediaUrl } from '../utils/r2'

type UserRow = typeof users.$inferSelect
type RoleRow = typeof roles.$inferSelect
type MediaRow = typeof media.$inferSelect

interface ProfileRow {
  user: UserRow
  role: RoleRow | null
  avatarMedia: MediaRow | null
}

function toUserProfile({ user, role, avatarMedia }: ProfileRow): UserProfile {
  return {
    id: user.id,
    staff: user.staff,
    isRoot: user.isRoot,
    status: user.status,
    registrationStatus: user.registrationStatus,
    fullName: user.fullName,
    jobTitle: user.jobTitle,
    email: user.staff ? user.email : null,
    emailVerified: user.staff ? user.emailVerified : false,
    phone: user.phone,
    phoneVerified: user.phoneVerified,
    availablePoints: user.availablePoints,
    role: role ? { id: role.id, label: role.label, level: role.level } : null,
    avatarMediaId: user.avatarMediaId,
    avatarUrl: avatarMedia ? buildMediaUrl(avatarMedia.key) : user.avatarUrl,
    avatarAlt: avatarMedia?.alt ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }
}

function profileQuery() {
  return getDb()
    .select({ user: users, role: roles, avatarMedia: media })
    .from(users)
    .leftJoin(roles, eq(users.roleId, roles.id))
    .leftJoin(media, eq(users.avatarMediaId, media.id))
}

export async function getUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const [row] = await profileQuery().where(eq(users.id, userId)).limit(1)

  return row ? toUserProfile(row) : null
}

function normalizeOptionalText(
  value: string | null | undefined,
): string | null | undefined {
  if (value === undefined) {
    return undefined
  }

  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

export async function updateUserProfile(
  actor: AuthUser,
  input: UpdateProfileInput,
): Promise<UserProfile> {
  const fullName = normalizeOptionalText(input.fullName)
  const jobTitle = normalizeOptionalText(input.jobTitle)

  if (
    !actor.staff &&
    (jobTitle !== undefined || input.avatarMediaId !== undefined)
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  if (input.avatarMediaId !== undefined && input.avatarMediaId !== null) {
    const [avatar] = await getDb()
      .select({ id: media.id })
      .from(media)
      .where(eq(media.id, input.avatarMediaId))
      .limit(1)

    if (!avatar) {
      throwApiError(404, 'MEDIA_NOT_FOUND')
    }
  }

  const updates: Partial<typeof users.$inferInsert> = {
    updatedAt: new Date(),
  }

  if (fullName !== undefined) {
    updates.fullName = fullName
  }

  if (jobTitle !== undefined) {
    updates.jobTitle = jobTitle
  }

  if (input.avatarMediaId !== undefined) {
    updates.avatarMediaId = input.avatarMediaId
  }

  await getDb().update(users).set(updates).where(eq(users.id, actor.id))

  const profile = await getUserProfile(actor.id)

  if (!profile) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  return profile
}

function profileTakenError(channel: LoginChannel): never {
  throwApiError(
    409,
    channel === 'email' ? 'PROFILE_EMAIL_TAKEN' : 'PROFILE_PHONE_TAKEN',
  )
}

export async function prepareProfileIdentifierChange(
  actor: AuthUser,
  channel: LoginChannel,
  rawIdentifier: string,
): Promise<string> {
  if (channel === 'email' && !actor.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const identifier = normalizeProfileIdentifier(channel, rawIdentifier)

  if (!identifier) {
    throwApiError(400, 'PROFILE_IDENTIFIER_INVALID')
  }

  const current = channel === 'email' ? actor.email : actor.phone

  if (current === identifier) {
    throwApiError(400, 'PROFILE_IDENTIFIER_UNCHANGED')
  }

  const column = channel === 'email' ? users.email : users.phone
  const [existing] = await getDb()
    .select({ id: users.id })
    .from(users)
    .where(and(eq(column, identifier), ne(users.id, actor.id)))
    .limit(1)

  if (existing) {
    profileTakenError(channel)
  }

  return identifier
}

export async function applyProfileIdentifierChange(
  userId: string,
  channel: LoginChannel,
  rawIdentifier: string,
  actor?: Pick<AuthUser, 'staff'>,
): Promise<UserProfile> {
  if (channel === 'email' && actor && !actor.staff) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const identifier = normalizeProfileIdentifier(channel, rawIdentifier)

  if (!identifier) {
    throwApiError(400, 'PROFILE_IDENTIFIER_INVALID')
  }

  try {
    await getDb().transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
        .for('update')

      if (!target) {
        throwApiError(404, 'USERS_NOT_FOUND')
      }

      if (channel === 'email' && !target.staff) {
        throwApiError(403, 'AUTH_FORBIDDEN')
      }

      const current = channel === 'email' ? target.email : target.phone

      if (current === identifier) {
        return
      }

      const column = channel === 'email' ? users.email : users.phone
      const [existing] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(column, identifier), ne(users.id, userId)))
        .limit(1)

      if (existing) {
        profileTakenError(channel)
      }

      const updates: Partial<typeof users.$inferInsert> =
        channel === 'email'
          ? {
              email: identifier,
              emailVerified: false,
              emailVerifiedAt: null,
              updatedAt: new Date(),
            }
          : {
              phone: identifier,
              phoneVerified: false,
              phoneVerifiedAt: null,
              updatedAt: new Date(),
            }

      await tx.update(users).set(updates).where(eq(users.id, userId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_unique')) {
      profileTakenError('email')
    }

    if (isUniqueViolation(error, 'users_phone_unique')) {
      profileTakenError('phone')
    }

    throw error
  }

  const profile = await getUserProfile(userId)

  if (!profile) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  return profile
}

import { desc, eq } from 'drizzle-orm'
import type { AuthUser } from '#shared/types/auth'
import { getDb } from '../db'
import { roles, users } from '../db/schema'
import { assertPermission, hasPermission } from '../utils/auth'
import { isForeignKeyViolation, isUniqueViolation } from '../utils/db-error'
import { getRolePermissions } from './auth'

type UserRow = typeof users.$inferSelect
type RoleRow = typeof roles.$inferSelect

export interface AdminUserRole {
  id: string
  label: string
  level: number
}

export interface AdminUser {
  id: string
  email: string | null
  phone: string | null
  fullName: string | null
  jobTitle: string | null
  staff: boolean
  isRoot: boolean
  status: 'active' | 'suspended' | 'disabled'
  registrationStatus: 'provisional' | 'registered'
  availablePoints: number
  emailVerified: boolean
  phoneVerified: boolean
  role: AdminUserRole | null
  createdBy: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateAdminUserInput {
  email: string
  fullName: string
  jobTitle?: string | null
  roleId?: string | null
}

export interface UpdateAdminUserInput {
  email?: string
  fullName?: string
  jobTitle?: string | null
  roleId?: string | null
  status?: 'active' | 'suspended' | 'disabled'
}

interface UserWithRole {
  user: UserRow
  role: RoleRow | null
}

function normalizeJobTitle(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function actorLevel(actor: AuthUser): number {
  return actor.role?.level ?? 0
}

function userLevel(target: UserWithRole): number {
  if (!target.user.staff) {
    return -1
  }

  return target.role?.level ?? 0
}

function assertCanModifyUser(actor: AuthUser, target: UserWithRole): void {
  if (actor.isRoot) {
    return
  }

  if (
    target.user.isRoot ||
    target.user.id === actor.id ||
    userLevel(target) >= actorLevel(actor)
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }
}

function assertCanAssignRole(actor: AuthUser, role: RoleRow): void {
  if (actor.isRoot) {
    return
  }

  if (role.level > actorLevel(actor)) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const owned = new Set(actor.permissions)

  if (getRolePermissions(role).some((permission) => !owned.has(permission))) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }
}

function toAdminUser({ user, role }: UserWithRole): AdminUser {
  return {
    id: user.id,
    email: user.staff ? user.email : null,
    phone: user.phone,
    fullName: user.fullName,
    jobTitle: user.jobTitle,
    staff: user.staff,
    isRoot: user.isRoot,
    status: user.status,
    registrationStatus: user.registrationStatus,
    availablePoints: user.availablePoints,
    emailVerified: user.emailVerified,
    phoneVerified: user.phoneVerified,
    role: role ? { id: role.id, label: role.label, level: role.level } : null,
    createdBy: user.createdBy,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function baseQuery() {
  return getDb()
    .select({ user: users, role: roles })
    .from(users)
    .leftJoin(roles, eq(users.roleId, roles.id))
}

async function findUserWithRole(userId: string): Promise<UserWithRole | null> {
  const [row] = await baseQuery().where(eq(users.id, userId)).limit(1)

  return row ?? null
}

async function findRoleById(roleId: string): Promise<RoleRow | null> {
  const [role] = await getDb()
    .select()
    .from(roles)
    .where(eq(roles.id, roleId))
    .limit(1)

  return role ?? null
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  const rows = await baseQuery().orderBy(desc(users.createdAt), desc(users.id))

  return rows.map(toAdminUser)
}

export async function getAdminUser(userId: string): Promise<AdminUser | null> {
  const row = await findUserWithRole(userId)

  return row ? toAdminUser(row) : null
}

export async function createAdminUser(
  actor: AuthUser,
  input: CreateAdminUserInput,
): Promise<AdminUser> {
  let roleId: string | null = null

  if (input.roleId) {
    assertPermission(actor, 'users_assign_role')

    const role = await findRoleById(input.roleId)

    if (!role) {
      throwApiError(404, 'ROLES_NOT_FOUND')
    }

    assertCanAssignRole(actor, role)
    roleId = role.id
  }

  try {
    const [created] = await getDb()
      .insert(users)
      .values({
        email: input.email,
        fullName: input.fullName,
        jobTitle: normalizeJobTitle(input.jobTitle),
        staff: true,
        status: 'active',
        roleId,
        createdBy: actor.id,
      })
      .returning({ id: users.id })

    const user = await getAdminUser(created!.id)

    if (!user) {
      throwApiError(404, 'USERS_NOT_FOUND')
    }

    return user
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_unique')) {
      throwApiError(409, 'USERS_EMAIL_TAKEN')
    }

    throw error
  }
}

export async function updateAdminUser(
  actor: AuthUser,
  userId: string,
  input: UpdateAdminUserInput,
): Promise<AdminUser> {
  if (
    !hasPermission(actor, 'users_update') &&
    !hasPermission(actor, 'users_assign_role') &&
    !hasPermission(actor, 'users_suspend')
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  try {
    await getDb().transaction(async (tx) => {
      const [targetUser] = await tx
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
        .for('update')

      if (!targetUser) {
        throwApiError(404, 'USERS_NOT_FOUND')
      }

      let targetRole: RoleRow | null = null

      if (targetUser.roleId) {
        const [role] = await tx
          .select()
          .from(roles)
          .where(eq(roles.id, targetUser.roleId))
          .limit(1)

        targetRole = role ?? null
      }

      const nextFullName = input.fullName ?? targetUser.fullName
      const nextEmail = input.email ?? targetUser.email
      const nextJobTitle =
        input.jobTitle !== undefined
          ? normalizeJobTitle(input.jobTitle)
          : targetUser.jobTitle
      const nextRoleId =
        input.roleId !== undefined ? input.roleId : targetUser.roleId
      const nextStatus = input.status ?? targetUser.status

      const fullNameChanged =
        input.fullName !== undefined && input.fullName !== targetUser.fullName
      const emailChanged =
        input.email !== undefined && input.email !== targetUser.email
      const jobTitleChanged =
        input.jobTitle !== undefined && nextJobTitle !== targetUser.jobTitle
      const roleChanged =
        input.roleId !== undefined && input.roleId !== targetUser.roleId
      const statusChanged =
        input.status !== undefined && input.status !== targetUser.status

      const profileChanged = fullNameChanged || emailChanged || jobTitleChanged

      assertCanModifyUser(actor, { user: targetUser, role: targetRole })

      if (profileChanged) {
        assertPermission(actor, 'users_update')
      }

      if (roleChanged) {
        assertPermission(actor, 'users_assign_role')
      }

      if (statusChanged) {
        assertPermission(actor, 'users_suspend')
      }

      if (!profileChanged && !roleChanged && !statusChanged) {
        return
      }

      if (!targetUser.staff && input.email !== undefined) {
        throwApiError(400, 'USERS_CUSTOMER_EMAIL')
      }

      if (targetUser.id === actor.id && nextStatus !== 'active') {
        throwApiError(400, 'USERS_SELF_STATUS')
      }

      if (roleChanged) {
        if (!targetUser.staff && nextRoleId !== null) {
          throwApiError(400, 'USERS_CUSTOMER_ROLE')
        }

        if (nextRoleId !== null) {
          const [nextRole] = await tx
            .select()
            .from(roles)
            .where(eq(roles.id, nextRoleId))
            .limit(1)

          if (!nextRole) {
            throwApiError(404, 'ROLES_NOT_FOUND')
          }

          assertCanAssignRole(actor, nextRole)
        }
      }

      const updates: Partial<typeof users.$inferInsert> = {
        updatedAt: new Date(),
      }

      if (profileChanged) {
        if (fullNameChanged) {
          updates.fullName = nextFullName
        }

        if (emailChanged) {
          updates.email = nextEmail
        }

        if (jobTitleChanged) {
          updates.jobTitle = nextJobTitle
        }
      }

      if (roleChanged) {
        updates.roleId = nextRoleId
      }

      if (statusChanged) {
        updates.status = nextStatus
      }

      await tx.update(users).set(updates).where(eq(users.id, userId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_unique')) {
      throwApiError(409, 'USERS_EMAIL_TAKEN')
    }

    throw error
  }

  const updated = await getAdminUser(userId)

  if (!updated) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  return updated
}

export async function deleteAdminUser(
  actor: AuthUser,
  userId: string,
): Promise<void> {
  try {
    await getDb().transaction(async (tx) => {
      const [targetUser] = await tx
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
        .for('update')

      if (!targetUser) {
        throwApiError(404, 'USERS_NOT_FOUND')
      }

      let targetRole: RoleRow | null = null

      if (targetUser.roleId) {
        const [role] = await tx
          .select()
          .from(roles)
          .where(eq(roles.id, targetUser.roleId))
          .limit(1)

        targetRole = role ?? null
      }

      if (targetUser.id === actor.id) {
        throwApiError(400, 'USERS_SELF_DELETE')
      }

      assertCanModifyUser(actor, { user: targetUser, role: targetRole })

      await tx.delete(users).where(eq(users.id, userId))
    })
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      throwApiError(409, 'USERS_HAS_RECORDS')
    }

    throw error
  }
}

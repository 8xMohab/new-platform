import { asc, count, eq, isNotNull } from 'drizzle-orm'
import {
  allPermissions,
  permissionColumnKey,
  type Permission,
} from '#shared/permissions'
import type { AuthUser } from '#shared/types/auth'
import { getDb } from '../db'
import { roles, users } from '../db/schema'
import { isForeignKeyViolation, isUniqueViolation } from '../utils/db-error'
import { getRolePermissions } from './auth'

type RoleRow = typeof roles.$inferSelect

type CamelCase<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCase<Tail>>}`
  : S

type RolePermissionFields = {
  [K in Permission as CamelCase<K>]: boolean
}

export interface AdminRole {
  id: string
  label: string
  level: number
  permissions: Permission[]
  permissionCount: number
  userCount: number
  createdAt: Date
  updatedAt: Date
}

export interface AdminRoleAssignedUser {
  id: string
  email: string | null
  fullName: string | null
  staff: boolean
  isRoot: boolean
  status: 'active' | 'suspended' | 'disabled'
}

export interface AdminRoleDetail extends AdminRole {
  assignedUsers: AdminRoleAssignedUser[]
}

export interface AdminRoleOption {
  id: string
  label: string
  level: number
}

export interface RoleInput {
  label: string
  level: number
  permissions: Permission[]
}

function rolePermissionFields(
  permissions: readonly Permission[],
): RolePermissionFields {
  const enabled = new Set(permissions)
  const fields: Record<string, boolean> = {}

  for (const permission of allPermissions) {
    fields[permissionColumnKey(permission)] = enabled.has(permission)
  }

  return fields as RolePermissionFields
}

function actorLevel(actor: AuthUser): number {
  return actor.role?.level ?? 0
}

function assertCanCreateRole(actor: AuthUser, level: number): void {
  if (actor.isRoot) {
    return
  }

  // A role manager may only create classes strictly below their own level.
  if (level >= actorLevel(actor)) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }
}

function assertCanManageRole(
  actor: AuthUser,
  role: Pick<RoleRow, 'id' | 'level'>,
  nextLevel?: number,
): void {
  if (actor.isRoot) {
    return
  }

  if (
    actor.role?.id === role.id ||
    role.level >= actorLevel(actor) ||
    (nextLevel !== undefined && nextLevel >= actorLevel(actor))
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }
}

function assertCanGrantPermissions(
  actor: AuthUser,
  permissions: readonly Permission[],
): void {
  if (actor.isRoot) {
    return
  }

  const owned = new Set(actor.permissions)

  for (const permission of permissions) {
    if (!owned.has(permission)) {
      throwApiError(403, 'AUTH_FORBIDDEN')
    }
  }
}

function toAdminRole(role: RoleRow, userCount: number): AdminRole {
  const permissions = getRolePermissions(role)

  return {
    id: role.id,
    label: role.label,
    level: role.level,
    permissions,
    permissionCount: permissions.length,
    userCount,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  }
}

export async function listAdminRoles(): Promise<AdminRole[]> {
  const db = getDb()
  const roleRows = await db
    .select()
    .from(roles)
    .orderBy(asc(roles.level), asc(roles.label))

  const counts = await db
    .select({
      roleId: users.roleId,
      value: count().mapWith(Number),
    })
    .from(users)
    .where(isNotNull(users.roleId))
    .groupBy(users.roleId)

  const countByRole = new Map(
    counts.map((row) => [row.roleId, row.value] as const),
  )

  return roleRows.map((role) =>
    toAdminRole(role, countByRole.get(role.id) ?? 0),
  )
}

export async function listAdminRoleOptions(): Promise<AdminRoleOption[]> {
  return getDb()
    .select({
      id: roles.id,
      label: roles.label,
      level: roles.level,
    })
    .from(roles)
    .orderBy(asc(roles.label))
}

export async function getAdminRole(
  roleId: string,
): Promise<AdminRoleDetail | null> {
  const db = getDb()
  const [role] = await db
    .select()
    .from(roles)
    .where(eq(roles.id, roleId))
    .limit(1)

  if (!role) {
    return null
  }

  const assignedUsers = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      staff: users.staff,
      isRoot: users.isRoot,
      status: users.status,
    })
    .from(users)
    .where(eq(users.roleId, roleId))
    .orderBy(asc(users.email))

  return {
    ...toAdminRole(role, assignedUsers.length),
    assignedUsers,
  }
}

export async function createAdminRole(
  actor: AuthUser,
  input: RoleInput,
): Promise<AdminRoleDetail> {
  assertCanCreateRole(actor, input.level)
  assertCanGrantPermissions(actor, input.permissions)

  try {
    const [created] = await getDb()
      .insert(roles)
      .values({
        label: input.label,
        level: input.level,
        ...rolePermissionFields(input.permissions),
      })
      .returning({ id: roles.id })

    const role = await getAdminRole(created!.id)

    if (!role) {
      throwApiError(500, 'ROLES_NOT_FOUND')
    }

    return role
  } catch (error) {
    if (isUniqueViolation(error, 'roles_label_unique')) {
      throwApiError(409, 'ROLES_LABEL_TAKEN')
    }

    throw error
  }
}

export async function updateAdminRole(
  actor: AuthUser,
  roleId: string,
  input: RoleInput,
): Promise<AdminRoleDetail> {
  try {
    await getDb().transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(roles)
        .where(eq(roles.id, roleId))
        .limit(1)
        .for('update')

      if (!existing) {
        throwApiError(404, 'ROLES_NOT_FOUND')
      }

      assertCanManageRole(actor, existing, input.level)
      assertCanGrantPermissions(actor, input.permissions)

      await tx
        .update(roles)
        .set({
          label: input.label,
          level: input.level,
          ...rolePermissionFields(input.permissions),
          updatedAt: new Date(),
        })
        .where(eq(roles.id, roleId))
    })
  } catch (error) {
    if (isUniqueViolation(error, 'roles_label_unique')) {
      throwApiError(409, 'ROLES_LABEL_TAKEN')
    }

    throw error
  }

  const updated = await getAdminRole(roleId)

  if (!updated) {
    throwApiError(404, 'ROLES_NOT_FOUND')
  }

  return updated
}

export async function deleteAdminRole(
  actor: AuthUser,
  roleId: string,
): Promise<void> {
  try {
    await getDb().transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(roles)
        .where(eq(roles.id, roleId))
        .limit(1)
        .for('update')

      if (!existing) {
        throwApiError(404, 'ROLES_NOT_FOUND')
      }

      assertCanManageRole(actor, existing)

      const [assigned] = await tx
        .select({ value: count().mapWith(Number) })
        .from(users)
        .where(eq(users.roleId, roleId))

      if ((assigned?.value ?? 0) > 0) {
        throwApiError(409, 'ROLES_IN_USE')
      }

      await tx.delete(roles).where(eq(roles.id, roleId))
    })
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      throwApiError(409, 'ROLES_IN_USE')
    }

    throw error
  }
}

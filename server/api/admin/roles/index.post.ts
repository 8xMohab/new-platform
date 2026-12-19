import { createRoleSchema } from '#shared/validation/rbac'
import { createAdminRole } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'roles_create')
  const body = await readValidatedBody(event, createRoleSchema.parse)

  return createAdminRole(actor, body)
})

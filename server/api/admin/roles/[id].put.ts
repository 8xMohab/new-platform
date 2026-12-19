import { roleIdParamsSchema, updateRoleSchema } from '#shared/validation/rbac'
import { updateAdminRole } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'roles_update')

  const { id } = await getValidatedRouterParams(event, roleIdParamsSchema.parse)
  const body = await readValidatedBody(event, updateRoleSchema.parse)

  return updateAdminRole(actor, id, body)
})

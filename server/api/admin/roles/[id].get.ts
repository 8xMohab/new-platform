import { roleIdParamsSchema } from '#shared/validation/rbac'
import { getAdminRole } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'roles_read')

  const { id } = await getValidatedRouterParams(event, roleIdParamsSchema.parse)
  const role = await getAdminRole(id)

  if (!role) {
    throwApiError(404, 'ROLES_NOT_FOUND')
  }

  return role
})

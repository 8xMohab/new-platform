import { roleIdParamsSchema } from '#shared/validation/rbac'
import { deleteAdminRole } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'roles_delete')

  const { id } = await getValidatedRouterParams(event, roleIdParamsSchema.parse)

  await deleteAdminRole(actor, id)

  return { deleted: true }
})

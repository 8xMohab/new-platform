import { userIdParamsSchema } from '#shared/validation/rbac'
import { deleteAdminUser } from '../../../services/admin-users'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'users_delete')

  const { id } = await getValidatedRouterParams(event, userIdParamsSchema.parse)

  await deleteAdminUser(actor, id)

  return { deleted: true }
})

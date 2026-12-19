import { userIdParamsSchema } from '#shared/validation/rbac'
import { getAdminUser } from '../../../services/admin-users'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'users_read')

  const { id } = await getValidatedRouterParams(event, userIdParamsSchema.parse)
  const user = await getAdminUser(id)

  if (!user) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  return user
})

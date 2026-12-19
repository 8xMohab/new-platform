import { updateUserSchema, userIdParamsSchema } from '#shared/validation/rbac'
import { updateAdminUser } from '../../../services/admin-users'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)

  const { id } = await getValidatedRouterParams(event, userIdParamsSchema.parse)
  const body = await readValidatedBody(event, updateUserSchema.parse)

  return updateAdminUser(actor, id, body)
})

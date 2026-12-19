import { createUserSchema } from '#shared/validation/rbac'
import { createAdminUser } from '../../../services/admin-users'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'users_create')
  const body = await readValidatedBody(event, createUserSchema.parse)

  return createAdminUser(actor, body)
})

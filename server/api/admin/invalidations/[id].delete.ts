import { adminInvalidationIdParamsSchema } from '#shared/validation/verification-admin'
import { deleteInvalidation } from '../../../services/segments'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'tokens_revoke')
  const { id } = await getValidatedRouterParams(
    event,
    adminInvalidationIdParamsSchema.parse,
  )
  await deleteInvalidation(id)

  return { id }
})

import { invalidationListQuerySchema } from '#shared/validation/verification-admin'
import { listAdminInvalidations } from '../../../services/admin-verifications'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const query = await getValidatedQuery(
    event,
    invalidationListQuerySchema.parse,
  )

  return listAdminInvalidations(query)
})

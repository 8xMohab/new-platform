import { verificationListQuerySchema } from '#shared/validation/verification-admin'
import { listAdminVerifications } from '../../../services/admin-verifications'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const query = await getValidatedQuery(
    event,
    verificationListQuerySchema.parse,
  )

  return listAdminVerifications(query)
})

import { claimListQuerySchema } from '#shared/validation/verification-admin'
import { listAdminClaims } from '../../../services/admin-verifications'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const query = await getValidatedQuery(event, claimListQuerySchema.parse)

  return listAdminClaims(query)
})

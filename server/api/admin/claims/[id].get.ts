import { localeQuerySchema } from '#shared/validation/locale'
import { adminClaimIdParamsSchema } from '#shared/validation/verification-admin'
import { getAdminClaim } from '../../../services/admin-verifications'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const { id } = await getValidatedRouterParams(
    event,
    adminClaimIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const claim = await getAdminClaim(id, locale)

  if (!claim) {
    throwApiError(404, 'CLAIMS_NOT_FOUND')
  }

  return claim
})

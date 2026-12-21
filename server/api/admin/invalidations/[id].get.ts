import { localeQuerySchema } from '#shared/validation/locale'
import { adminInvalidationIdParamsSchema } from '#shared/validation/verification-admin'
import { getAdminInvalidation } from '../../../services/admin-verifications'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const { id } = await getValidatedRouterParams(
    event,
    adminInvalidationIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const invalidation = await getAdminInvalidation(id, locale)

  if (!invalidation) {
    throwApiError(404, 'INVALIDATIONS_NOT_FOUND')
  }

  return invalidation
})

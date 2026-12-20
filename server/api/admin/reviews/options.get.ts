import { localeQuerySchema } from '#shared/validation/locale'
import { getAdminReviewOptions } from '../../../services/admin-reviews'
import { hasPermission, requireAuth } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  if (
    !hasPermission(user, 'reviews_read') &&
    !hasPermission(user, 'reviews_create') &&
    !hasPermission(user, 'reviews_update')
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getAdminReviewOptions(locale)
})

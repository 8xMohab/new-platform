import { localeQuerySchema } from '#shared/validation/locale'
import { getAdminProductOptions } from '../../../services/admin-products'
import { hasPermission, requireAuth } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  if (
    !hasPermission(user, 'products_read') &&
    !hasPermission(user, 'products_create') &&
    !hasPermission(user, 'products_update')
  ) {
    throwApiError(403, 'AUTH_FORBIDDEN')
  }

  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getAdminProductOptions(locale)
})

import { localeQuerySchema } from '#shared/validation/locale'
import { listAdminReviews } from '../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'reviews_read')

  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listAdminReviews(locale)
})

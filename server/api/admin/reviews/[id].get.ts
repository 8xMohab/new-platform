import { localeQuerySchema } from '#shared/validation/locale'
import { adminReviewIdParamsSchema } from '#shared/validation/reviews'
import { getAdminReview } from '../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'reviews_read')

  const { id } = await getValidatedRouterParams(
    event,
    adminReviewIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const review = await getAdminReview(id, locale)

  if (!review) {
    throwApiError(404, 'REVIEWS_NOT_FOUND')
  }

  return review
})

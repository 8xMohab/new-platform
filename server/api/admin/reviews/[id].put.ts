import { localeQuerySchema } from '#shared/validation/locale'
import {
  adminReviewIdParamsSchema,
  updateReviewSchema,
} from '#shared/validation/reviews'
import {
  getAdminReview,
  updateAdminReview,
} from '../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'reviews_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminReviewIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const body = await readValidatedBody(event, updateReviewSchema.parse)

  await updateAdminReview(actor, id, body)

  const review = await getAdminReview(id, locale)

  if (!review) {
    throwApiError(404, 'REVIEWS_NOT_FOUND')
  }

  return review
})

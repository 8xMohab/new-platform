import { adminReviewIdParamsSchema } from '#shared/validation/reviews'
import { publishAdminReview } from '../../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'reviews_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminReviewIdParamsSchema.parse,
  )

  await publishAdminReview(actor, id)

  return { published: true }
})

import { createReviewSchema } from '#shared/validation/reviews'
import { createAdminReview } from '../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'reviews_create')
  const body = await readValidatedBody(event, createReviewSchema.parse)

  return createAdminReview(actor, body)
})

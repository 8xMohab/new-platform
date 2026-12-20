import { adminReviewIdParamsSchema } from '#shared/validation/reviews'
import { archiveAdminReview } from '../../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'reviews_archive')

  const { id } = await getValidatedRouterParams(
    event,
    adminReviewIdParamsSchema.parse,
  )

  await archiveAdminReview(actor, id)

  return { archived: true }
})

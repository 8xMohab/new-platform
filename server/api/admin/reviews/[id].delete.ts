import { adminReviewIdParamsSchema } from '#shared/validation/reviews'
import { deleteAdminReview } from '../../../services/admin-reviews'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'reviews_delete')

  const { id } = await getValidatedRouterParams(
    event,
    adminReviewIdParamsSchema.parse,
  )

  await deleteAdminReview(id)

  return { deleted: true }
})

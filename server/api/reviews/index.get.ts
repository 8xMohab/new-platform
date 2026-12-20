import { listPublicReviewsQuerySchema } from '#shared/validation/reviews'
import { listPublicReviews } from '../../services/reviews'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(
    event,
    listPublicReviewsQuerySchema.parse,
  )

  return listPublicReviews(query)
})

import { localeQuerySchema } from '#shared/validation/locale'
import { reviewSlugParamsSchema } from '#shared/validation/reviews'
import { getPublicReviewBySlug } from '../../services/reviews'

export default defineEventHandler(async (event) => {
  const params = await getValidatedRouterParams(
    event,
    reviewSlugParamsSchema.parse,
  )
  const query = await getValidatedQuery(event, localeQuerySchema.parse)

  const review = await getPublicReviewBySlug({
    locale: query.locale,
    slug: params.slug,
  })

  if (!review) {
    throwApiError(404, 'REVIEWS_NOT_FOUND')
  }

  return review
})

import { localeQuerySchema } from '#shared/validation/locale'
import { categorySlugParamsSchema } from '#shared/validation/categories'
import { getPublicCategoryBySlug } from '../../services/categories'

export default defineEventHandler(async (event) => {
  const { slug } = await getValidatedRouterParams(
    event,
    categorySlugParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  const category = await getPublicCategoryBySlug({ locale, slug })

  if (!category) {
    throwApiError(404, 'CATEGORIES_NOT_FOUND')
  }

  return category
})

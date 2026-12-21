import { localeQuerySchema } from '#shared/validation/locale'
import { adminCategoryIdParamsSchema } from '#shared/validation/categories'
import { getAdminCategory } from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_read')

  const { id } = await getValidatedRouterParams(
    event,
    adminCategoryIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const category = await getAdminCategory(id, locale)

  if (!category) {
    throwApiError(404, 'CATEGORIES_NOT_FOUND')
  }

  return category
})

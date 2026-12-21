import { localeQuerySchema } from '#shared/validation/locale'
import {
  adminCategoryIdParamsSchema,
  updateCategorySchema,
} from '#shared/validation/categories'
import {
  getAdminCategory,
  updateAdminCategory,
} from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminCategoryIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const body = await readValidatedBody(event, updateCategorySchema.parse)

  await updateAdminCategory(id, body)

  const category = await getAdminCategory(id, locale)

  if (!category) {
    throwApiError(404, 'CATEGORIES_NOT_FOUND')
  }

  return category
})

import { localeQuerySchema } from '#shared/validation/locale'
import { getAdminCategoryOptions } from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_read')

  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getAdminCategoryOptions(locale)
})

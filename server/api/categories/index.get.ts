import { localeQuerySchema } from '#shared/validation/locale'
import { listPublicCategories } from '../../services/categories'

export default defineEventHandler(async (event) => {
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listPublicCategories(locale)
})

import {
  adminProductIdParamsSchema,
  localeQuerySchema,
} from '#shared/validation/products'
import { getAdminProductTranslationContent } from '../../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getAdminProductTranslationContent(id, locale)
})

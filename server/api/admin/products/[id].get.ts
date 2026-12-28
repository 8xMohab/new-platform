import { localeQuerySchema } from '#shared/validation/locale'
import { adminProductIdParamsSchema } from '#shared/validation/products'
import { getAdminProduct } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_read')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const product = await getAdminProduct(id, locale)

  if (!product) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  return product
})

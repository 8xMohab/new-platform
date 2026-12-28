import { localeQuerySchema } from '#shared/validation/locale'
import { listAdminProducts } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_read')

  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listAdminProducts(locale)
})

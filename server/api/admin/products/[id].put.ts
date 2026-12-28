import { localeQuerySchema } from '#shared/validation/locale'
import {
  adminProductIdParamsSchema,
  updateAdminProductSchema,
} from '#shared/validation/products'
import {
  getAdminProduct,
  updateAdminProduct,
} from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'products_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const body = await readValidatedBody(event, updateAdminProductSchema.parse)

  await updateAdminProduct(actor, id, body)

  const product = await getAdminProduct(id, locale)

  if (!product) {
    throwApiError(404, 'PRODUCTS_NOT_FOUND')
  }

  return product
})

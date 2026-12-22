import { localeQuerySchema } from '#shared/validation/locale'
import { shopOrderIdParamsSchema } from '#shared/validation/shop'
import { getAdminShopOrder } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'shop_orders_read')

  const { id } = await getValidatedRouterParams(
    event,
    shopOrderIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const order = await getAdminShopOrder(id, locale)

  if (!order) {
    throwApiError(404, 'SHOP_ORDERS_NOT_FOUND')
  }

  return order
})

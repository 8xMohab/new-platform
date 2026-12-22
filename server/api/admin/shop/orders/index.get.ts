import { localeQuerySchema } from '#shared/validation/locale'
import { listAdminShopOrdersQuerySchema } from '#shared/validation/shop'
import { listAdminShopOrders } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'shop_orders_read')

  const query = await getValidatedQuery(
    event,
    listAdminShopOrdersQuerySchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listAdminShopOrders(query, locale)
})

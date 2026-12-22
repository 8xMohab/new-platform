import { listAdminShopItemsQuerySchema } from '#shared/validation/shop'
import { listAdminShopItems } from '../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'shop_items_read')

  const query = await getValidatedQuery(
    event,
    listAdminShopItemsQuerySchema.parse,
  )

  return listAdminShopItems(query)
})

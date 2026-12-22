import { shopItemIdParamsSchema } from '#shared/validation/shop'
import { getAdminShopItem } from '../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'shop_items_read')

  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )
  const item = await getAdminShopItem(id)

  if (!item) {
    throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
  }

  return item
})

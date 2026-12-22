import { createShopItemSchema } from '#shared/validation/shop'
import { createAdminShopItem } from '../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'shop_items_create')
  const body = await readValidatedBody(event, createShopItemSchema.parse)

  return createAdminShopItem(actor, body)
})

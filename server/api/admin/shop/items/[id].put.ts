import {
  shopItemIdParamsSchema,
  updateShopItemSchema,
} from '#shared/validation/shop'
import { updateAdminShopItem } from '../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'shop_items_update')

  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, updateShopItemSchema.parse)

  return updateAdminShopItem(actor, id, body)
})

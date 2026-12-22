import { shopItemIdParamsSchema } from '#shared/validation/shop'
import {
  archiveAdminShopItem,
  getAdminShopItem,
} from '../../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'shop_items_archive')
  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )

  await archiveAdminShopItem(actor, id)

  return getAdminShopItem(id)
})

import { shopItemIdParamsSchema } from '#shared/validation/shop'
import { deleteAdminShopItem } from '../../../../services/admin-shop-items'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'shop_items_delete')

  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )

  await deleteAdminShopItem(id)

  return { deleted: true }
})

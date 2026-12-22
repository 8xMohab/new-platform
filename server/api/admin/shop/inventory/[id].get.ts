import { localeQuerySchema } from '#shared/validation/locale'
import { inventoryIdParamsSchema } from '#shared/validation/shop'
import { getAdminInventoryItem } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'user_inventory_read')

  const { id } = await getValidatedRouterParams(
    event,
    inventoryIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const item = await getAdminInventoryItem(id, locale)

  if (!item) {
    throwApiError(404, 'INVENTORY_NOT_FOUND')
  }

  return item
})

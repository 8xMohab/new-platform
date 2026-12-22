import { localeQuerySchema } from '#shared/validation/locale'
import {
  inventoryIdParamsSchema,
  updateInventorySchema,
} from '#shared/validation/shop'
import { updateAdminInventoryItem } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'user_inventory_update')

  const { id } = await getValidatedRouterParams(
    event,
    inventoryIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const body = await readValidatedBody(event, updateInventorySchema.parse)

  return updateAdminInventoryItem(id, body, locale)
})

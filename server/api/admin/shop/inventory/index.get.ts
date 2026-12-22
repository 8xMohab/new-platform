import { localeQuerySchema } from '#shared/validation/locale'
import { listAdminInventoryQuerySchema } from '#shared/validation/shop'
import { listAdminInventory } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'user_inventory_read')

  const query = await getValidatedQuery(
    event,
    listAdminInventoryQuerySchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listAdminInventory(query, locale)
})

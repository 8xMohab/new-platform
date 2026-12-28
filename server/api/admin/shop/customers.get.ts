import { listAdminShopCustomersQuerySchema } from '#shared/validation/shop'
import { listAdminShopCustomers } from '../../../services/admin-shop'
export default defineEventHandler(async (event) => {
  await requireAnyPermission(event, [
    'user_transactions_read',
    'loyalty_transactions_adjust',
  ])

  const query = await getValidatedQuery(
    event,
    listAdminShopCustomersQuerySchema.parse,
  )

  return listAdminShopCustomers(query.search)
})

import { listAdminShopCustomersQuerySchema } from '#shared/validation/shop'
import { listAdminShopCustomers } from '../../../services/admin-shop'
import { requireAnyShopStaff } from '../../../utils/shop-auth'

export default defineEventHandler(async (event) => {
  await requireAnyShopStaff(event)

  const query = await getValidatedQuery(
    event,
    listAdminShopCustomersQuerySchema.parse,
  )

  return listAdminShopCustomers(query.search)
})

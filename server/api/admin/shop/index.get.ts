import { getAdminShopOverview } from '../../../services/admin-shop'
import { requireAnyShopStaff } from '../../../utils/shop-auth'

export default defineEventHandler(async (event) => {
  await requireAnyShopStaff(event)

  return getAdminShopOverview()
})

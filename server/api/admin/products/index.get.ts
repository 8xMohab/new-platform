import { listAdminProducts } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_read')

  return listAdminProducts()
})

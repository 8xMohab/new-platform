import { listAdminCategories } from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_read')

  return listAdminCategories()
})

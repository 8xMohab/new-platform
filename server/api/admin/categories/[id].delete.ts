import { adminCategoryIdParamsSchema } from '#shared/validation/categories'
import { deleteAdminCategory } from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_delete')

  const { id } = await getValidatedRouterParams(
    event,
    adminCategoryIdParamsSchema.parse,
  )

  await deleteAdminCategory(id)

  return { deleted: true }
})

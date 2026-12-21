import { adminCategoryIdParamsSchema } from '#shared/validation/categories'
import { archiveAdminCategory } from '../../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'categories_archive')

  const { id } = await getValidatedRouterParams(
    event,
    adminCategoryIdParamsSchema.parse,
  )

  await archiveAdminCategory(id)

  return { archived: true }
})

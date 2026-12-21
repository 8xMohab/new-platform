import { createCategorySchema } from '#shared/validation/categories'
import { createAdminCategory } from '../../../services/admin-categories'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'categories_create')
  const body = await readValidatedBody(event, createCategorySchema.parse)

  return createAdminCategory(actor, body)
})

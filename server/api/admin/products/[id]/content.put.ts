import {
  adminProductIdParamsSchema,
  updateAdminProductContentSchema,
} from '#shared/validation/products'
import { updateAdminProductTranslationContent } from '../../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const body = await readValidatedBody(
    event,
    updateAdminProductContentSchema.parse,
  )

  return updateAdminProductTranslationContent(id, body.locale, body.content)
})

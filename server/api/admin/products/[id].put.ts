import {
  adminProductIdParamsSchema,
  updateAdminProductSchema,
} from '#shared/validation/products'
import { updateAdminProductTranslations } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, updateAdminProductSchema.parse)

  return updateAdminProductTranslations(
    id,
    body.translations,
    body.imageMediaId,
  )
})

import { createAdminProductSchema } from '#shared/validation/products'
import { createAdminProduct } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'products_create')
  const body = await readValidatedBody(event, createAdminProductSchema.parse)

  return createAdminProduct(actor, body)
})

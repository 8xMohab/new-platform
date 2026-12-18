import { itemIdParamsSchema } from '#shared/validation/batches'
import { deleteItem } from '../../../services/items'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_update')

  const { id } = await getValidatedRouterParams(event, itemIdParamsSchema.parse)

  return deleteItem(id)
})

import { itemIdParamsSchema } from '#shared/validation/batches'
import { getItemCodeExport } from '../../../../services/code-exports'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_generate_tokens')

  const { id } = await getValidatedRouterParams(event, itemIdParamsSchema.parse)

  return getItemCodeExport(id, getRequestURL(event).origin)
})

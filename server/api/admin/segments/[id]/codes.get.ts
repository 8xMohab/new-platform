import { segmentIdParamsSchema } from '#shared/validation/batches'
import { getSegmentCodeExport } from '../../../../services/code-exports'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_generate_tokens')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )

  return getSegmentCodeExport(id, getRequestURL(event).origin)
})

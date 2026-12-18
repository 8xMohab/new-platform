import { segmentIdParamsSchema } from '#shared/validation/batches'
import { deactivateSegment } from '../../../../services/segments'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'tokens_revoke')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )

  return deactivateSegment(id)
})

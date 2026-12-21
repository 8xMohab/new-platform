import { segmentIdParamsSchema } from '#shared/validation/batches'
import { replaceCodesBatchSchema } from '#shared/validation/verification-admin'
import { replaceSegmentCodesBatch } from '../../../../services/segments'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'tokens_revoke')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, replaceCodesBatchSchema.parse)

  return replaceSegmentCodesBatch(actor, id, body.content)
})

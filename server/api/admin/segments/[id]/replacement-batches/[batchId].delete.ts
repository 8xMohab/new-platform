import { replacementBatchIdParamsSchema } from '#shared/validation/verification-admin'
import { deleteSegmentReplacementBatch } from '../../../../../services/segments'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'tokens_revoke')
  const { id, batchId } = await getValidatedRouterParams(
    event,
    replacementBatchIdParamsSchema.parse,
  )

  return deleteSegmentReplacementBatch(id, batchId)
})

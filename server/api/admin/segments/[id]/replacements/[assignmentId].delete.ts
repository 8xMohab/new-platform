import { replacementAssignmentParamsSchema } from '#shared/validation/verification-admin'
import { deleteSegmentReplacement } from '../../../../../services/segments'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'tokens_revoke')
  const { id, assignmentId } = await getValidatedRouterParams(
    event,
    replacementAssignmentParamsSchema.parse,
  )

  return deleteSegmentReplacement(id, assignmentId)
})

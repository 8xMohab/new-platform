import { segmentIdParamsSchema } from '#shared/validation/batches'
import { replaceCodeSchema } from '#shared/validation/verification-admin'
import { replaceSegmentCode } from '../../../../services/segments'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'tokens_revoke')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, replaceCodeSchema.parse)

  return replaceSegmentCode(actor, id, body)
})

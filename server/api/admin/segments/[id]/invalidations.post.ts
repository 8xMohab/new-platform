import { segmentIdParamsSchema } from '#shared/validation/batches'
import { createInvalidationSchema } from '#shared/validation/verification-admin'
import { createUnitInvalidation } from '../../../../services/segments'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'tokens_revoke')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, createInvalidationSchema.parse)

  return createUnitInvalidation(actor, id, body)
})

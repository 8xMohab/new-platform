import { createBatchSchema } from '#shared/validation/batches'
import { createBatch } from '../../../services/batches'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'batches_create')
  const body = await readValidatedBody(event, createBatchSchema.parse)

  return createBatch({ ...body, actorId: actor.id })
})

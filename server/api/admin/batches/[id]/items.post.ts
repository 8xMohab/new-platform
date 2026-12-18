import {
  addBatchItemSchema,
  batchIdParamsSchema,
} from '#shared/validation/batches'
import { localeQuerySchema } from '#shared/validation/locale'
import { addBatchItem } from '../../../../services/batches'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'batches_update')

  const { id } = await getValidatedRouterParams(
    event,
    batchIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const body = await readValidatedBody(event, addBatchItemSchema.parse)

  return addBatchItem({ ...body, batchId: id, locale, actorId: actor.id })
})

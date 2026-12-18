import { batchIdParamsSchema } from '#shared/validation/batches'
import { localeQuerySchema } from '#shared/validation/locale'
import { getBatch } from '../../../services/batches'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_read')

  const { id } = await getValidatedRouterParams(
    event,
    batchIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getBatch(id, locale)
})

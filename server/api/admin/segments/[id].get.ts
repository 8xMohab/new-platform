import { segmentIdParamsSchema } from '#shared/validation/batches'
import { localeQuerySchema } from '#shared/validation/locale'
import { getAdminSegmentDetail } from '../../../services/segments'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_read')

  const { id } = await getValidatedRouterParams(
    event,
    segmentIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getAdminSegmentDetail(id, locale)
})

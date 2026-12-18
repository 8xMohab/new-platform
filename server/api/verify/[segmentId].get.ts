import { verificationSegmentParamsSchema } from '#shared/validation/verification'
import { localeQuerySchema } from '#shared/validation/locale'
import { getVerificationProductInfo } from '../../services/verifications'

export default defineEventHandler(async (event) => {
  const { segmentId } = await getValidatedRouterParams(
    event,
    verificationSegmentParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getVerificationProductInfo(segmentId, locale)
})

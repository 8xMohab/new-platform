import { localeQuerySchema } from '#shared/validation/locale'
import { getPublicSiteStatus } from '../../services/site-settings'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, localeQuerySchema.parse)

  return getPublicSiteStatus(query.locale)
})

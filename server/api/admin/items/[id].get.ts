import { itemIdParamsSchema } from '#shared/validation/batches'
import { localeQuerySchema } from '#shared/validation/locale'
import { getItem } from '../../../services/items'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_read')

  const { id } = await getValidatedRouterParams(event, itemIdParamsSchema.parse)
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return getItem(id, locale)
})

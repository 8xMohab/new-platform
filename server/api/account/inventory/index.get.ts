import { localeQuerySchema } from '#shared/validation/locale'
import { listCustomerInventory } from '../../../services/shop'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listCustomerInventory(actor.id, locale)
})

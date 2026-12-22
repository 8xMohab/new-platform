import { localeQuerySchema } from '#shared/validation/locale'
import { listCustomerTransactions } from '../../../services/shop'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listCustomerTransactions(actor.id, locale)
})

import { localeQuerySchema } from '#shared/validation/locale'
import { listAdminTransactionsQuerySchema } from '#shared/validation/shop'
import { listAdminTransactions } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  await requireAnyPermission(event, [
    'user_transactions_read',
    'loyalty_transactions_adjust',
  ])

  const query = await getValidatedQuery(
    event,
    listAdminTransactionsQuerySchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listAdminTransactions(query, locale)
})

import { manualLoyaltyAdjustmentSchema } from '#shared/validation/shop'
import { adjustLoyaltyPoints } from '../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'loyalty_transactions_adjust')
  const body = await readValidatedBody(
    event,
    manualLoyaltyAdjustmentSchema.parse,
  )

  return adjustLoyaltyPoints(actor, body)
})

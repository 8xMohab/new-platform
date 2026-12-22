import { inventoryIdParamsSchema } from '#shared/validation/shop'
import { redeemInventoryItem } from '../../../../services/shop'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const { id } = await getValidatedRouterParams(
    event,
    inventoryIdParamsSchema.parse,
  )

  return redeemInventoryItem(actor, id)
})

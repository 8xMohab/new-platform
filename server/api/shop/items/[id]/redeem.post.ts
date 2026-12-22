import { shopItemIdParamsSchema } from '#shared/validation/shop'
import { findAuthUserById } from '../../../../services/auth'
import { redeemShopItem } from '../../../../services/shop'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )

  const result = await redeemShopItem(actor, id)
  const user = await findAuthUserById(actor.id)

  if (!user) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  await setUserSession(event, { user })

  return {
    ...result,
    user,
  }
})

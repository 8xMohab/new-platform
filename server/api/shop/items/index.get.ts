import { listPublicShopItemsQuerySchema } from '#shared/validation/shop'
import { listPublicShopItems } from '../../../services/shop'

export default defineEventHandler(async (event) => {
  const { locale } = await getValidatedQuery(
    event,
    listPublicShopItemsQuerySchema.parse,
  )

  return listPublicShopItems(locale)
})

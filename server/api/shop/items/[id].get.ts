import { localeQuerySchema } from '#shared/validation/locale'
import { shopItemIdParamsSchema } from '#shared/validation/shop'
import { getPublicShopItem } from '../../../services/shop'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(
    event,
    shopItemIdParamsSchema.parse,
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)
  const item = await getPublicShopItem(id, locale)

  if (!item) {
    throwApiError(404, 'SHOP_ITEMS_NOT_FOUND')
  }

  return item
})

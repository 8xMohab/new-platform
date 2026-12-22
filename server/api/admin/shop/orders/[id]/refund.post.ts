import { localeQuerySchema } from '#shared/validation/locale'
import {
  refundShopOrderSchema,
  shopOrderIdParamsSchema,
} from '#shared/validation/shop'
import {
  getAdminShopOrder,
  refundShopOrder,
} from '../../../../../services/admin-shop'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'shop_orders_refund')
  const { id } = await getValidatedRouterParams(
    event,
    shopOrderIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, (value) =>
    refundShopOrderSchema.parse(value ?? {}),
  )
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  await refundShopOrder(actor, id, body)

  const order = await getAdminShopOrder(id, locale)

  if (!order) {
    throwApiError(404, 'SHOP_ORDERS_NOT_FOUND')
  }

  return order
})

import { listProductsQuerySchema } from '#shared/validation/products'
import { listPublicProducts } from '../../services/products'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, listProductsQuerySchema.parse)
  const cursor = query.cursor ? decodeTimestampCursor(query.cursor) : null

  if (query.cursor && !cursor) {
    throwApiError(400, 'PRODUCTS_INVALID_CURSOR')
  }

  return listPublicProducts({
    locale: query.locale,
    limit: query.limit,
    cursor,
  })
})

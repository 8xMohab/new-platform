import {
  localeQuerySchema,
  productSlugParamsSchema,
} from '#shared/validation/products'
import { getPublicProductBySlug } from '../../services/products'

export default defineEventHandler(async (event) => {
  const params = await getValidatedRouterParams(
    event,
    productSlugParamsSchema.parse,
  )
  const query = await getValidatedQuery(event, localeQuerySchema.parse)

  const product = await getPublicProductBySlug({
    locale: query.locale,
    slug: params.slug,
  })

  if (!product) {
    throwApiError(404, 'PRODUCT_NOT_FOUND')
  }

  return product
})

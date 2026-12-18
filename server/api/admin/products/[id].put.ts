import { queryCollection } from '@nuxt/content/server'
import { contentPathToQueryPath } from '#shared/utils/content'
import {
  adminProductIdParamsSchema,
  updateAdminProductSchema,
} from '#shared/validation/products'
import { updateAdminProductTranslations } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'products_update')

  const { id } = await getValidatedRouterParams(
    event,
    adminProductIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, updateAdminProductSchema.parse)

  // Content is Git-managed, so a linked path must already resolve to an
  // indexed Markdown document. Writers create the file in Nuxt Studio first.
  for (const translation of body.translations) {
    if (!translation.contentPath) {
      continue
    }

    const document = await queryCollection(event, 'products')
      .path(contentPathToQueryPath(translation.contentPath))
      .first()

    if (!document) {
      throwApiError(400, 'PRODUCTS_CONTENT_NOT_FOUND')
    }
  }

  return updateAdminProductTranslations(id, body.translations)
})

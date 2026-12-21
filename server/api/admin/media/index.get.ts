import { mediaListQuerySchema } from '#shared/validation/media'
import { listMedia } from '../../../services/media'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'media_read')

  const query = await getValidatedQuery(event, mediaListQuerySchema.parse)

  return listMedia(query)
})

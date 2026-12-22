import { mediaListQuerySchema } from '#shared/validation/media'
import { listMedia } from '../../services/media'

export default defineEventHandler(async (event) => {
  await requireStaff(event)

  const query = await getValidatedQuery(event, mediaListQuerySchema.parse)

  return listMedia(query)
})

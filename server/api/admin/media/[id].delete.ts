import { mediaIdParamsSchema } from '#shared/validation/media'
import { deleteMedia } from '../../../services/media'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'media_delete')

  const { id } = await getValidatedRouterParams(
    event,
    mediaIdParamsSchema.parse,
  )

  await deleteMedia(id)

  return { deleted: true }
})

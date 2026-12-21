import {
  mediaIdParamsSchema,
  updateMediaSchema,
} from '#shared/validation/media'
import { updateMedia } from '../../../services/media'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'media_update')

  const { id } = await getValidatedRouterParams(
    event,
    mediaIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, updateMediaSchema.parse)

  return updateMedia(actor, id, body)
})

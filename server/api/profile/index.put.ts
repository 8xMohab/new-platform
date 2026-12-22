import { updateProfileSchema } from '#shared/validation/profile'
import { updateUserProfile } from '../../services/profile'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const body = await readValidatedBody(event, updateProfileSchema.parse)

  return updateUserProfile(actor, body)
})

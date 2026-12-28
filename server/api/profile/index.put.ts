import { updateProfileSchema } from '#shared/validation/profile'
import { updateUserProfile } from '../../services/profile'
import { refreshSessionUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const body = await readValidatedBody(event, updateProfileSchema.parse)
  const profile = await updateUserProfile(actor, body)

  await refreshSessionUser(event, actor.id)

  return profile
})

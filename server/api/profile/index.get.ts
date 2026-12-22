import { getUserProfile } from '../../services/profile'

export default defineEventHandler(async (event) => {
  const actor = await requireAuth(event)
  const profile = await getUserProfile(actor.id)

  if (!profile) {
    throwApiError(404, 'USERS_NOT_FOUND')
  }

  return profile
})

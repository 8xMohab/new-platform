import { countUnseenNotifications } from '../../services/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  return { count: await countUnseenNotifications(user.id) }
})

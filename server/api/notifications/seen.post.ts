import { markAllNotificationsSeen } from '../../services/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  return { count: await markAllNotificationsSeen(user.id) }
})

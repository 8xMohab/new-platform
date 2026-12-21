import { notificationIdParamsSchema } from '#shared/validation/notifications'
import { markNotificationSeen } from '../../../services/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const { id } = await getValidatedRouterParams(
    event,
    notificationIdParamsSchema.parse,
  )

  await markNotificationSeen(user.id, id)

  return { seen: true }
})

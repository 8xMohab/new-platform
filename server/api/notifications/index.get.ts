import { localeQuerySchema } from '#shared/validation/locale'
import { listUserNotifications } from '../../services/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const { locale } = await getValidatedQuery(event, localeQuerySchema.parse)

  return listUserNotifications(user.id, locale)
})

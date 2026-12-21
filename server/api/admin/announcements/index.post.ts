import { createAnnouncementSchema } from '#shared/validation/announcements'
import { createAdminAnnouncement } from '../../../services/admin-announcements'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'announcements_create')
  const body = await readValidatedBody(event, createAnnouncementSchema.parse)

  return createAdminAnnouncement(actor, body)
})

import { listAdminAnnouncements } from '../../../services/admin-announcements'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'announcements_read')

  return listAdminAnnouncements()
})

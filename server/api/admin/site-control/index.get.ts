import { getAdminSiteControl } from '../../../services/site-settings'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'site_control_read')

  return getAdminSiteControl()
})

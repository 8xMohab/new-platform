import { listAdminUsers } from '../../../services/admin-users'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'users_read')

  return listAdminUsers()
})

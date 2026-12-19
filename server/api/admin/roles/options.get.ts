import { listAdminRoleOptions } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'users_assign_role')

  return listAdminRoleOptions()
})

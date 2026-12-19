import { listAdminRoles } from '../../../services/admin-roles'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'roles_read')

  return listAdminRoles()
})

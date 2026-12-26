import { adminClaimIdParamsSchema } from '#shared/validation/verification-admin'
import { unrevokeClaim } from '../../../../services/claims'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'verifications_revoke')
  const { id } = await getValidatedRouterParams(
    event,
    adminClaimIdParamsSchema.parse,
  )

  return unrevokeClaim(actor, id)
})

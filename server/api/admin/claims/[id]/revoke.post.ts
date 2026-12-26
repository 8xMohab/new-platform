import {
  adminClaimIdParamsSchema,
  revokeClaimSchema,
} from '#shared/validation/verification-admin'
import { revokeClaim } from '../../../../services/claims'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'verifications_revoke')
  const { id } = await getValidatedRouterParams(
    event,
    adminClaimIdParamsSchema.parse,
  )
  const body = await readValidatedBody(event, revokeClaimSchema.parse)
  const result = await revokeClaim(actor, id, body.reason)

  return {
    ...result,
    revokedAt: result.revokedAt.toISOString(),
  }
})

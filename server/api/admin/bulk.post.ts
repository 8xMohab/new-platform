import { bulkOperationContentSchema } from '#shared/validation/verification-admin'
import { processBulkOperations } from '../../services/bulk-operations'

export default defineEventHandler(async (event) => {
  const actor = await requireAnyPermission(event, [
    'tokens_revoke',
    'verifications_revoke',
  ])
  const body = await readValidatedBody(event, bulkOperationContentSchema.parse)

  return processBulkOperations(actor, body.content)
})

import { setResponseHeader } from 'h3'
import { verificationExportQuerySchema } from '#shared/validation/verification-admin'
import { buildVerificationsExport } from '../../../services/verifications-export'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'verifications_read')

  const query = await getValidatedQuery(
    event,
    verificationExportQuerySchema.parse,
  )
  const file = await buildVerificationsExport(query)

  setResponseHeader(
    event,
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  setResponseHeader(
    event,
    'Content-Disposition',
    `attachment; filename="${file.filename}"`,
  )
  setResponseHeader(event, 'Cache-Control', 'no-store')

  return file.buffer
})

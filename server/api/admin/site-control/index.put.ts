import { updateSiteControlSchema } from '#shared/validation/site-control'
import { updateSiteControl } from '../../../services/site-settings'

export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'site_control_update')
  const body = await readValidatedBody(event, updateSiteControlSchema.parse)

  return updateSiteControl(actor, body)
})

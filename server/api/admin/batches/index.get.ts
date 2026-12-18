import { listBatches } from '../../../services/batches'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'batches_read')

  return listBatches()
})

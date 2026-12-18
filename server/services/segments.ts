import { eq } from 'drizzle-orm'
import { getDb } from '../db'
import { batches, items, segments } from '../db/schema'

async function touchItemAndBatch(
  tx: Parameters<Parameters<ReturnType<typeof getDb>['transaction']>[0]>[0],
  itemId: string,
  batchId: string,
) {
  await tx
    .update(items)
    .set({ updatedAt: new Date() })
    .where(eq(items.id, itemId))

  await tx
    .update(batches)
    .set({ updatedAt: new Date() })
    .where(eq(batches.id, batchId))
}

/**
 * Invalidates a whole segment. The status flag makes every unit in the segment
 * stop verifying while all claims and verification history remain intact.
 */
export async function deactivateSegment(segmentId: string) {
  return getDb().transaction(async (tx) => {
    const [segment] = await tx
      .select()
      .from(segments)
      .where(eq(segments.id, segmentId))
      .limit(1)
      .for('update')

    if (!segment) {
      throwApiError(404, 'SEGMENTS_NOT_FOUND')
    }

    if (!segment.status) {
      return segment
    }

    const [updated] = await tx
      .update(segments)
      .set({ status: false })
      .where(eq(segments.id, segment.id))
      .returning()

    if (!updated) {
      throw new Error('Updating the segment returned no row.')
    }

    const [item] = await tx
      .select({ batchId: items.batchId })
      .from(items)
      .where(eq(items.id, segment.itemId))
      .limit(1)

    if (item) {
      await touchItemAndBatch(tx, segment.itemId, item.batchId)
    }

    return updated
  })
}

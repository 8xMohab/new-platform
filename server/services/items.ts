import { and, count, desc, eq, inArray } from 'drizzle-orm'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import { getDb } from '../db'
import {
  batches,
  claims,
  codeAssignments,
  codeReplacementBatches,
  invalidations,
  items,
  productTranslations,
  products,
  segments,
  verifications,
} from '../db/schema'

interface SegmentReferences {
  claims: number
  verifications: number
  invalidations: number
  codeAssignments: number
  replacementBatches: number
}

const emptyReferences: SegmentReferences = {
  claims: 0,
  verifications: 0,
  invalidations: 0,
  codeAssignments: 0,
  replacementBatches: 0,
}

/** Product name in the active locale, falling back to English. */
async function getProductName(
  productId: string,
  locale: SupportedLocale,
): Promise<string | null> {
  const rows = await getDb()
    .select({
      locale: productTranslations.locale,
      name: productTranslations.name,
    })
    .from(productTranslations)
    .where(
      and(
        eq(productTranslations.productId, productId),
        inArray(productTranslations.locale, [locale, fallbackLocale]),
      ),
    )

  let fallbackName: string | null = null

  for (const row of rows) {
    if (row.locale === locale) {
      return row.name
    }

    if (row.locale === fallbackLocale) {
      fallbackName = row.name
    }
  }

  return fallbackName
}

/**
 * Counts the records that prevent a segment from being deleted. Deletion is
 * only safe when no claim, verification, or invalidation points at the segment.
 */
async function getSegmentReferences(segmentIds: string[]) {
  const references = new Map<string, SegmentReferences>()

  if (segmentIds.length === 0) {
    return references
  }

  const db = getDb()

  const [
    claimRows,
    verificationRows,
    invalidationRows,
    assignmentRows,
    replacementBatchRows,
  ] = await Promise.all([
    db
      .select({
        segmentId: claims.segmentId,
        value: count().mapWith(Number),
      })
      .from(claims)
      .where(inArray(claims.segmentId, segmentIds))
      .groupBy(claims.segmentId),
    db
      .select({
        segmentId: verifications.segmentId,
        value: count().mapWith(Number),
      })
      .from(verifications)
      .where(inArray(verifications.segmentId, segmentIds))
      .groupBy(verifications.segmentId),
    db
      .select({
        segmentId: invalidations.segmentId,
        value: count().mapWith(Number),
      })
      .from(invalidations)
      .where(inArray(invalidations.segmentId, segmentIds))
      .groupBy(invalidations.segmentId),
    db
      .select({
        segmentId: codeAssignments.segmentId,
        value: count().mapWith(Number),
      })
      .from(codeAssignments)
      .where(inArray(codeAssignments.segmentId, segmentIds))
      .groupBy(codeAssignments.segmentId),
    db
      .select({
        segmentId: codeReplacementBatches.segmentId,
        value: count().mapWith(Number),
      })
      .from(codeReplacementBatches)
      .where(inArray(codeReplacementBatches.segmentId, segmentIds))
      .groupBy(codeReplacementBatches.segmentId),
  ])

  function entry(segmentId: string) {
    const existing = references.get(segmentId) ?? { ...emptyReferences }
    references.set(segmentId, existing)

    return existing
  }

  for (const row of claimRows) {
    entry(row.segmentId).claims = row.value
  }

  for (const row of verificationRows) {
    if (row.segmentId) {
      entry(row.segmentId).verifications = row.value
    }
  }

  for (const row of invalidationRows) {
    entry(row.segmentId).invalidations = row.value
  }

  for (const row of assignmentRows) {
    entry(row.segmentId).codeAssignments = row.value
  }

  for (const row of replacementBatchRows) {
    entry(row.segmentId).replacementBatches = row.value
  }

  return references
}

export async function getItem(itemId: string, locale: SupportedLocale) {
  const db = getDb()

  const [row] = await db
    .select({
      id: items.id,
      quantity: items.quantity,
      loyaltyProgram: items.loyaltyProgram,
      loyaltyPointsPerToken: items.loyaltyPointsPerToken,
      redundancyEnabled: items.redundancyEnabled,
      redundancyPercentage: items.redundancyPercentage,
      createdAt: items.createdAt,
      updatedAt: items.updatedAt,
      batchId: batches.id,
      batchLabel: batches.label,
      batchNumber: batches.batchNumber,
      batchStatus: batches.status,
      productId: products.id,
      productBrand: products.brand,
      productStatus: products.status,
    })
    .from(items)
    .innerJoin(batches, eq(items.batchId, batches.id))
    .innerJoin(products, eq(items.productId, products.id))
    .where(eq(items.id, itemId))
    .limit(1)

  if (!row) {
    throwApiError(404, 'ITEMS_NOT_FOUND')
  }

  const [segmentRows, productName] = await Promise.all([
    db
      .select()
      .from(segments)
      .where(eq(segments.itemId, itemId))
      .orderBy(desc(segments.quantity), segments.id),
    getProductName(row.productId, locale),
  ])

  const references = await getSegmentReferences(
    segmentRows.map((segment) => segment.id),
  )

  const itemSegments = segmentRows.map((segment) => {
    const segmentReferences = references.get(segment.id) ?? {
      ...emptyReferences,
    }
    const referenceCount =
      segmentReferences.claims +
      segmentReferences.verifications +
      segmentReferences.invalidations +
      segmentReferences.codeAssignments +
      segmentReferences.replacementBatches

    return {
      ...segment,
      references: segmentReferences,
      referenceCount,
    }
  })

  const referenceCount = itemSegments.reduce(
    (total, segment) => total + segment.referenceCount,
    0,
  )

  return {
    id: row.id,
    quantity: row.quantity,
    loyaltyProgram: row.loyaltyProgram,
    loyaltyPointsPerToken: row.loyaltyPointsPerToken,
    redundancyEnabled: row.redundancyEnabled,
    redundancyPercentage: row.redundancyPercentage,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    batch: {
      id: row.batchId,
      label: row.batchLabel,
      batchNumber: row.batchNumber,
      status: row.batchStatus,
    },
    product: {
      id: row.productId,
      brand: row.productBrand,
      name: productName,
      status: row.productStatus,
    },
    referenceCount,
    // Deleting an item removes all of its segments. It is only allowed when
    // none of the segments has any claims, verifications, invalidations, or
    // replacement-code history, and the parent batch is still active.
    canDelete: row.batchStatus && referenceCount === 0,
    segments: itemSegments,
  }
}

/**
 * Deletes an item together with all of its segments. Refused when any segment
 * has a claim, verification, invalidation, or replacement-code history, and
 * when the batch is archived.
 */
export async function deleteItem(itemId: string) {
  return getDb().transaction(async (tx) => {
    const [itemRow] = await tx
      .select({ id: items.id, batchId: items.batchId })
      .from(items)
      .where(eq(items.id, itemId))
      .limit(1)

    if (!itemRow) {
      throwApiError(404, 'ITEMS_NOT_FOUND')
    }

    const [batch] = await tx
      .select({ id: batches.id, status: batches.status })
      .from(batches)
      .where(eq(batches.id, itemRow.batchId))
      .limit(1)

    if (!batch) {
      throwApiError(404, 'BATCHES_NOT_FOUND')
    }

    if (!batch.status) {
      throwApiError(409, 'ITEMS_BATCH_ARCHIVED')
    }

    // Lock all segments before checking their history so no new claim,
    // verification, or invalidation can be inserted while deleting. Locking
    // segments before the item matches the order used by segment deactivation.
    const segmentRows = await tx
      .select({ id: segments.id })
      .from(segments)
      .where(eq(segments.itemId, itemRow.id))
      .orderBy(segments.id)
      .for('update')

    const [item] = await tx
      .select({ id: items.id })
      .from(items)
      .where(eq(items.id, itemRow.id))
      .limit(1)
      .for('update')

    if (!item) {
      throwApiError(404, 'ITEMS_NOT_FOUND')
    }

    const segmentIds = segmentRows.map((segment) => segment.id)

    if (segmentIds.length > 0) {
      const [claimCount] = await tx
        .select({ value: count().mapWith(Number) })
        .from(claims)
        .where(inArray(claims.segmentId, segmentIds))

      const [verificationCount] = await tx
        .select({ value: count().mapWith(Number) })
        .from(verifications)
        .where(inArray(verifications.segmentId, segmentIds))

      const [invalidationCount] = await tx
        .select({ value: count().mapWith(Number) })
        .from(invalidations)
        .where(inArray(invalidations.segmentId, segmentIds))

      const [assignmentCount] = await tx
        .select({ value: count().mapWith(Number) })
        .from(codeAssignments)
        .where(inArray(codeAssignments.segmentId, segmentIds))

      const [replacementBatchCount] = await tx
        .select({ value: count().mapWith(Number) })
        .from(codeReplacementBatches)
        .where(inArray(codeReplacementBatches.segmentId, segmentIds))

      const referenceCount =
        (claimCount?.value ?? 0) +
        (verificationCount?.value ?? 0) +
        (invalidationCount?.value ?? 0) +
        (assignmentCount?.value ?? 0) +
        (replacementBatchCount?.value ?? 0)

      if (referenceCount > 0) {
        throwApiError(409, 'ITEMS_HAS_RECORDS')
      }
    }

    await tx.delete(segments).where(eq(segments.itemId, item.id))
    await tx.delete(items).where(eq(items.id, item.id))
    await tx
      .update(batches)
      .set({ updatedAt: new Date() })
      .where(eq(batches.id, batch.id))

    return { id: item.id, batchId: batch.id }
  })
}

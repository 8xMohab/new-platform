import { and, count, desc, eq, gt } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminBatchRef,
  AdminCodeAssignment,
  AdminProductRef,
  AdminSegmentDetail,
  ReplacementBatchDeleteResult,
  ReplacementCodeResult,
  ReplacementDeleteResult,
} from '#shared/types/verification-admin'
import type {
  CreateInvalidationInput,
  ReplaceCodeInput,
} from '#shared/validation/verification-admin'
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
  users,
  verifications,
} from '../db/schema'
import {
  decryptSecurityCodeSlot,
  generateSecurityCode,
  isWellFormedSecurityCode,
} from '../utils/verification-crypto'
import { resolveSecurityCodeUnit } from './verifications'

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

/** Segment administration summary with reserve-code availability and history. */
export async function getAdminSegmentDetail(
  segmentId: string,
  locale: SupportedLocale,
): Promise<AdminSegmentDetail> {
  const db = getDb()

  const [row] = await db
    .select({
      id: segments.id,
      itemId: segments.itemId,
      quantity: segments.quantity,
      codeQuantity: segments.codeQuantity,
      keyVersion: segments.keyVersion,
      algorithmVersion: segments.algorithmVersion,
      status: segments.status,
      createdAt: segments.createdAt,
      batchId: batches.id,
      batchLabel: batches.label,
      batchNumber: batches.batchNumber,
      batchStatus: batches.status,
      productId: products.id,
      productBrand: products.brand,
    })
    .from(segments)
    .innerJoin(items, eq(segments.itemId, items.id))
    .innerJoin(batches, eq(items.batchId, batches.id))
    .innerJoin(products, eq(items.productId, products.id))
    .where(eq(segments.id, segmentId))
    .limit(1)

  if (!row) {
    throwApiError(404, 'SEGMENTS_NOT_FOUND')
  }

  const creator = alias(users, 'assignment_creator')
  const revoker = alias(users, 'assignment_revoker')
  const batchCreator = alias(users, 'replacement_batch_creator')

  const [
    translations,
    claimCount,
    verificationCount,
    invalidationCount,
    assignments,
    replacementBatchRows,
  ] = await Promise.all([
    db
      .select({
        locale: productTranslations.locale,
        name: productTranslations.name,
      })
      .from(productTranslations)
      .where(eq(productTranslations.productId, row.productId)),
    db
      .select({ value: count().mapWith(Number) })
      .from(claims)
      .where(eq(claims.segmentId, row.id)),
    db
      .select({ value: count().mapWith(Number) })
      .from(verifications)
      .where(eq(verifications.segmentId, row.id)),
    db
      .select({ value: count().mapWith(Number) })
      .from(invalidations)
      .where(eq(invalidations.segmentId, row.id)),
    db
      .select({
        id: codeAssignments.id,
        codeSlot: codeAssignments.codeSlot,
        unitNumber: codeAssignments.unitNumber,
        status: codeAssignments.status,
        replacedAssignmentId: codeAssignments.replacedAssignmentId,
        replacementBatchId: codeAssignments.replacementBatchId,
        createdAt: codeAssignments.createdAt,
        creatorId: creator.id,
        creatorEmail: creator.email,
        creatorFullName: creator.fullName,
        revokedAt: codeAssignments.revokedAt,
        revokerId: revoker.id,
        revokerEmail: revoker.email,
        revokerFullName: revoker.fullName,
      })
      .from(codeAssignments)
      .leftJoin(creator, eq(codeAssignments.createdBy, creator.id))
      .leftJoin(revoker, eq(codeAssignments.revokedBy, revoker.id))
      .where(eq(codeAssignments.segmentId, row.id))
      .orderBy(desc(codeAssignments.createdAt), desc(codeAssignments.id)),
    db
      .select({
        id: codeReplacementBatches.id,
        segmentId: codeReplacementBatches.segmentId,
        createdAt: codeReplacementBatches.createdAt,
        creatorId: batchCreator.id,
        creatorEmail: batchCreator.email,
        creatorFullName: batchCreator.fullName,
      })
      .from(codeReplacementBatches)
      .leftJoin(
        batchCreator,
        eq(codeReplacementBatches.createdBy, batchCreator.id),
      )
      .where(eq(codeReplacementBatches.segmentId, row.id))
      .orderBy(
        desc(codeReplacementBatches.createdAt),
        desc(codeReplacementBatches.id),
      ),
  ])

  const reflected = translations.find(
    (translation) => translation.locale === locale,
  )
  const fallback = translations.find(
    (translation) => translation.locale === fallbackLocale,
  )
  const resolvedName = (reflected ?? fallback)?.name

  const product: AdminProductRef | null = resolvedName
    ? { id: row.productId, name: resolvedName, brand: row.productBrand }
    : null
  const batch: AdminBatchRef = {
    id: row.batchId,
    label: row.batchLabel,
    batchNumber: row.batchNumber,
    status: row.batchStatus,
  }

  const reserveQuantity = row.codeQuantity - row.quantity
  const reserveAssignments = assignments.filter(
    (assignment) => assignment.codeSlot > row.quantity,
  )
  const active = reserveAssignments.filter(
    (assignment) => assignment.status === 'active',
  ).length
  const revoked = reserveAssignments.length - active

  const mappedAssignments: AdminCodeAssignment[] = assignments.map(
    (assignment) => ({
      id: assignment.id,
      codeSlot: assignment.codeSlot,
      unitNumber: assignment.unitNumber,
      status: assignment.status,
      replacedAssignmentId: assignment.replacedAssignmentId,
      replacementBatchId: assignment.replacementBatchId,
      createdAt: assignment.createdAt.toISOString(),
      createdBy: assignment.creatorId
        ? {
            id: assignment.creatorId,
            email: assignment.creatorEmail,
            fullName: assignment.creatorFullName,
          }
        : null,
      revokedAt: assignment.revokedAt?.toISOString() ?? null,
      revokedBy: assignment.revokerId
        ? {
            id: assignment.revokerId,
            email: assignment.revokerEmail,
            fullName: assignment.revokerFullName,
          }
        : null,
    }),
  )

  return {
    id: row.id,
    locale,
    product,
    batch,
    itemId: row.itemId,
    quantity: row.quantity,
    reserveQuantity,
    codeQuantity: row.codeQuantity,
    keyVersion: row.keyVersion,
    algorithmVersion: row.algorithmVersion,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    counts: {
      claims: claimCount[0]?.value ?? 0,
      verifications: verificationCount[0]?.value ?? 0,
      invalidations: invalidationCount[0]?.value ?? 0,
    },
    reserve: {
      total: reserveQuantity,
      assigned: reserveAssignments.length,
      active,
      revoked,
      available: Math.max(0, reserveQuantity - reserveAssignments.length),
    },
    assignments: mappedAssignments,
    replacementBatches: replacementBatchRows.map((batch) => {
      const batchAssignments = assignments.filter(
        (assignment) => assignment.replacementBatchId === batch.id,
      )

      return {
        id: batch.id,
        segmentId: batch.segmentId,
        createdAt: batch.createdAt.toISOString(),
        createdBy: batch.creatorId
          ? {
              id: batch.creatorId,
              email: batch.creatorEmail,
              fullName: batch.creatorFullName,
            }
          : null,
        assignmentCount: batchAssignments.length,
        activeCount: batchAssignments.filter(
          (assignment) => assignment.status === 'active',
        ).length,
      }
    }),
  }
}

type Transaction = Parameters<
  Parameters<ReturnType<typeof getDb>['transaction']>[0]
>[0]

interface LockedSegment {
  id: string
  quantity: number
  codeQuantity: number
  keyVersion: number
  algorithmVersion: number
  status: boolean
}

function findNextReserveSlot(
  quantity: number,
  reserveQuantity: number,
  used: Set<number>,
): number | null {
  for (let slot = quantity + 1; slot <= quantity + reserveQuantity; slot += 1) {
    if (!used.has(slot)) {
      return slot
    }
  }

  return null
}

async function applyReplacement(
  tx: Transaction,
  segment: LockedSegment,
  actor: AuthUser,
  unitNumber: number,
  codeSlot: number,
  replacementBatchId: string | null = null,
): Promise<{
  assignmentId: string
  revokedAssignmentId: string | null
}> {
  const [currentAssignment] = await tx
    .select({ id: codeAssignments.id })
    .from(codeAssignments)
    .where(
      and(
        eq(codeAssignments.segmentId, segment.id),
        eq(codeAssignments.unitNumber, unitNumber),
        eq(codeAssignments.status, 'active'),
      ),
    )
    .limit(1)

  let revokedAssignmentId: string | null = null

  if (currentAssignment) {
    revokedAssignmentId = currentAssignment.id
    await tx
      .update(codeAssignments)
      .set({
        status: 'revoked',
        revokedAt: new Date(),
        revokedBy: actor.id,
      })
      .where(eq(codeAssignments.id, currentAssignment.id))
  }

  const [assignment] = await tx
    .insert(codeAssignments)
    .values({
      segmentId: segment.id,
      codeSlot,
      unitNumber,
      replacedAssignmentId: revokedAssignmentId,
      replacementBatchId,
      createdBy: actor.id,
    })
    .returning({ id: codeAssignments.id })

  if (!assignment) {
    throw new Error('Inserting the code assignment returned no row.')
  }

  return { assignmentId: assignment.id, revokedAssignmentId }
}

async function lockSegmentForReplacement(
  tx: Transaction,
  segmentId: string,
): Promise<LockedSegment> {
  const [segment] = await tx
    .select({
      id: segments.id,
      quantity: segments.quantity,
      codeQuantity: segments.codeQuantity,
      keyVersion: segments.keyVersion,
      algorithmVersion: segments.algorithmVersion,
      status: segments.status,
    })
    .from(segments)
    .where(eq(segments.id, segmentId))
    .limit(1)
    .for('update')

  if (!segment) {
    throwApiError(404, 'SEGMENTS_NOT_FOUND')
  }

  if (!segment.status) {
    throwApiError(409, 'SEGMENTS_INACTIVE')
  }

  return segment
}

async function loadUsedReserveSlots(
  tx: Transaction,
  segment: LockedSegment,
): Promise<Set<number>> {
  const rows = await tx
    .select({ codeSlot: codeAssignments.codeSlot })
    .from(codeAssignments)
    .where(
      and(
        eq(codeAssignments.segmentId, segment.id),
        gt(codeAssignments.codeSlot, segment.quantity),
      ),
    )

  return new Set(rows.map((entry) => entry.codeSlot))
}

/**
 * Assigns the next unused reserve slot to a physical unit and revokes any
 * currently active replacement assignment for it. The physical unit is
 * resolved from the submitted security code (the legacy unit-number input is
 * still accepted for compatibility). The generated code resolves to the same
 * unit; the submitted code and any earlier replacement stop authenticating.
 */
export async function replaceSegmentCode(
  actor: AuthUser,
  segmentId: string,
  input: ReplaceCodeInput,
  replacementBatchId: string | null = null,
): Promise<ReplacementCodeResult> {
  return getDb().transaction(async (tx) => {
    const segment = await lockSegmentForReplacement(tx, segmentId)
    let unitNumber = input.unitNumber

    if (input.securityCode) {
      const resolution = await resolveSecurityCodeUnit(
        tx,
        segment,
        input.securityCode,
      )

      if (!resolution.ok) {
        if (resolution.failureReason === 'revoked_security_code') {
          throwApiError(400, 'SEGMENTS_REVOKED_SECURITY_CODE')
        }

        if (resolution.failureReason === 'invalidated_segment') {
          throwApiError(409, 'SEGMENTS_INACTIVE')
        }

        throwApiError(400, 'SEGMENTS_INVALID_SECURITY_CODE')
      }

      unitNumber = resolution.unitNumber
    }

    if (
      unitNumber === undefined ||
      unitNumber < 1 ||
      unitNumber > segment.quantity
    ) {
      throwApiError(400, 'SEGMENTS_UNIT_INVALID')
    }

    const reserveQuantity = segment.codeQuantity - segment.quantity
    const used = await loadUsedReserveSlots(tx, segment)
    const nextSlot = findNextReserveSlot(
      segment.quantity,
      reserveQuantity,
      used,
    )

    if (nextSlot === null) {
      throwApiError(409, 'SEGMENTS_NO_RESERVE_CODES')
    }

    const { assignmentId, revokedAssignmentId } = await applyReplacement(
      tx,
      segment,
      actor,
      unitNumber,
      nextSlot,
      replacementBatchId,
    )

    const securityCode = generateSecurityCode(
      {
        segmentId: segment.id,
        quantity: segment.quantity,
        codeQuantity: segment.codeQuantity,
        keyVersion: segment.keyVersion,
        algorithmVersion: segment.algorithmVersion,
      },
      nextSlot,
    )

    return {
      segmentId: segment.id,
      unitNumber,
      codeSlot: nextSlot,
      securityCode,
      assignmentId,
      revokedAssignmentId,
      replacementBatchId,
    }
  })
}

/** Creates a per-unit invalidation record for an active segment. */
export async function createUnitInvalidation(
  actor: AuthUser,
  segmentId: string,
  input: CreateInvalidationInput,
): Promise<{ id: string }> {
  return getDb().transaction(async (tx) => {
    const [segment] = await tx
      .select({
        id: segments.id,
        quantity: segments.quantity,
        codeQuantity: segments.codeQuantity,
        keyVersion: segments.keyVersion,
        algorithmVersion: segments.algorithmVersion,
        status: segments.status,
      })
      .from(segments)
      .where(eq(segments.id, segmentId))
      .limit(1)
      .for('update')

    if (!segment) {
      throwApiError(404, 'SEGMENTS_NOT_FOUND')
    }

    if (!segment.status) {
      throwApiError(409, 'SEGMENTS_INACTIVE')
    }

    let unitNumber = input.unitNumber

    if (input.securityCode) {
      const resolution = await resolveSecurityCodeUnit(
        tx,
        segment,
        input.securityCode,
      )

      if (!resolution.ok) {
        if (resolution.failureReason === 'revoked_security_code') {
          throwApiError(400, 'INVALIDATIONS_REVOKED_SECURITY_CODE')
        }

        if (resolution.failureReason === 'invalidated_segment') {
          throwApiError(409, 'SEGMENTS_INACTIVE')
        }

        throwApiError(400, 'INVALIDATIONS_INVALID_SECURITY_CODE')
      }

      unitNumber = resolution.unitNumber
    }

    if (
      unitNumber === undefined ||
      unitNumber < 1 ||
      unitNumber > segment.quantity
    ) {
      throwApiError(400, 'SEGMENTS_UNIT_INVALID')
    }

    const [existing] = await tx
      .select({ id: invalidations.id })
      .from(invalidations)
      .where(
        and(
          eq(invalidations.segmentId, segment.id),
          eq(invalidations.unitNumber, unitNumber),
        ),
      )
      .limit(1)

    if (existing) {
      throwApiError(409, 'INVALIDATIONS_ALREADY_EXISTS')
    }

    const [created] = await tx
      .insert(invalidations)
      .values({
        segmentId: segment.id,
        unitNumber,
        reason: input.reason,
        notes: input.notes,
        createdBy: actor.id,
      })
      .returning({ id: invalidations.id })

    if (!created) {
      throw new Error('Inserting the invalidation returned no row.')
    }

    return { id: created.id }
  })
}

/** Permanently removes an invalidation so the physical unit becomes valid again. */
export async function deleteInvalidation(
  invalidationId: string,
): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [invalidation] = await tx
      .select({
        id: invalidations.id,
        segmentId: invalidations.segmentId,
      })
      .from(invalidations)
      .where(eq(invalidations.id, invalidationId))
      .limit(1)
      .for('update')

    if (!invalidation) {
      throwApiError(404, 'INVALIDATIONS_NOT_FOUND')
    }

    await tx.delete(invalidations).where(eq(invalidations.id, invalidation.id))

    const [segment] = await tx
      .select({ itemId: segments.itemId })
      .from(segments)
      .where(eq(segments.id, invalidation.segmentId))
      .limit(1)

    if (segment) {
      const [item] = await tx
        .select({ batchId: items.batchId })
        .from(items)
        .where(eq(items.id, segment.itemId))
        .limit(1)

      if (item) {
        await touchItemAndBatch(tx, segment.itemId, item.batchId)
      }
    }
  })
}

async function deleteAssignmentInLockedSegment(
  tx: Transaction,
  segment: LockedSegment,
  target: { id: string; codeSlot: number; unitNumber: number },
): Promise<ReplacementDeleteResult> {
  const [current] = await tx
    .select({
      replacedAssignmentId: codeAssignments.replacedAssignmentId,
      replacementBatchId: codeAssignments.replacementBatchId,
    })
    .from(codeAssignments)
    .where(eq(codeAssignments.id, target.id))
    .limit(1)

  const previousId = current?.replacedAssignmentId ?? null
  const replacementBatchId = current?.replacementBatchId ?? null

  await tx.delete(codeAssignments).where(eq(codeAssignments.id, target.id))

  let reactivatedAssignmentId: string | null = null
  let restoredCodeSlot = target.unitNumber

  if (previousId) {
    const [previous] = await tx
      .select({
        id: codeAssignments.id,
        codeSlot: codeAssignments.codeSlot,
        unitNumber: codeAssignments.unitNumber,
      })
      .from(codeAssignments)
      .where(
        and(
          eq(codeAssignments.id, previousId),
          eq(codeAssignments.segmentId, segment.id),
        ),
      )
      .limit(1)
      .for('update')

    if (!previous || previous.unitNumber !== target.unitNumber) {
      throwApiError(409, 'SEGMENTS_REPLACEMENT_NOT_ACTIVE')
    }

    await tx
      .update(codeAssignments)
      .set({ status: 'active', revokedAt: null, revokedBy: null })
      .where(eq(codeAssignments.id, previous.id))

    reactivatedAssignmentId = previous.id
    restoredCodeSlot = previous.codeSlot
  }

  if (replacementBatchId) {
    const [remaining] = await tx
      .select({ value: count().mapWith(Number) })
      .from(codeAssignments)
      .where(eq(codeAssignments.replacementBatchId, replacementBatchId))

    if ((remaining?.value ?? 0) === 0) {
      await tx
        .delete(codeReplacementBatches)
        .where(eq(codeReplacementBatches.id, replacementBatchId))
    }
  }

  const restoredSecurityCode = generateSecurityCode(
    {
      segmentId: segment.id,
      quantity: segment.quantity,
      codeQuantity: segment.codeQuantity,
      keyVersion: segment.keyVersion,
      algorithmVersion: segment.algorithmVersion,
    },
    restoredCodeSlot,
  )

  return {
    segmentId: segment.id,
    assignmentId: target.id,
    unitNumber: target.unitNumber,
    codeSlot: target.codeSlot,
    reactivatedAssignmentId,
    restoredSecurityCode,
  }
}

async function loadLockedAssignment(
  tx: Transaction,
  segmentId: string,
  assignmentId: string,
) {
  const [assignment] = await tx
    .select({
      id: codeAssignments.id,
      codeSlot: codeAssignments.codeSlot,
      unitNumber: codeAssignments.unitNumber,
      status: codeAssignments.status,
    })
    .from(codeAssignments)
    .where(
      and(
        eq(codeAssignments.id, assignmentId),
        eq(codeAssignments.segmentId, segmentId),
      ),
    )
    .limit(1)
    .for('update')

  return assignment ?? null
}

async function touchSegmentItemAndBatch(
  tx: Transaction,
  segment: { id: string; itemId: string },
) {
  const [item] = await tx
    .select({ batchId: items.batchId })
    .from(items)
    .where(eq(items.id, segment.itemId))
    .limit(1)

  if (item) {
    await touchItemAndBatch(tx, segment.itemId, item.batchId)
  }
}

/** Deletes an active replacement assignment and restores the previous code. */
export async function deleteSegmentReplacement(
  segmentId: string,
  assignmentId: string,
): Promise<ReplacementDeleteResult> {
  return getDb().transaction(async (tx) => {
    const segment = await lockSegmentForReplacement(tx, segmentId)
    const assignment = await loadLockedAssignment(tx, segment.id, assignmentId)

    if (!assignment) {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_NOT_FOUND')
    }

    if (assignment.status !== 'active') {
      throwApiError(409, 'SEGMENTS_REPLACEMENT_NOT_ACTIVE')
    }

    if (assignment.codeSlot <= segment.quantity) {
      throwApiError(400, 'SEGMENTS_UNIT_INVALID')
    }

    const result = await deleteAssignmentInLockedSegment(
      tx,
      segment,
      assignment,
    )

    const [segmentRow] = await tx
      .select({ itemId: segments.itemId })
      .from(segments)
      .where(eq(segments.id, segment.id))
      .limit(1)

    if (segmentRow) {
      await touchSegmentItemAndBatch(tx, {
        id: segment.id,
        itemId: segmentRow.itemId,
      })
    }

    return result
  })
}

/** Deletes an active replacement identified by its replacement security code. */
export async function deleteReplacementByCode(
  segmentId: string,
  rawSecurityCode: string,
): Promise<ReplacementDeleteResult> {
  return getDb().transaction(async (tx) => {
    const segment = await lockSegmentForReplacement(tx, segmentId)
    const securityCode = rawSecurityCode.replace(/[\s-]/g, '').toUpperCase()

    if (!isWellFormedSecurityCode(securityCode, segment.algorithmVersion)) {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_NOT_FOUND')
    }

    let codeSlot: number

    try {
      codeSlot = decryptSecurityCodeSlot(
        {
          segmentId: segment.id,
          quantity: segment.quantity,
          codeQuantity: segment.codeQuantity,
          keyVersion: segment.keyVersion,
          algorithmVersion: segment.algorithmVersion,
        },
        securityCode,
      )
    } catch {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_NOT_FOUND')
    }

    if (codeSlot <= segment.quantity || codeSlot > segment.codeQuantity) {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_NOT_FOUND')
    }

    const [assignment] = await tx
      .select({
        id: codeAssignments.id,
        codeSlot: codeAssignments.codeSlot,
        unitNumber: codeAssignments.unitNumber,
        status: codeAssignments.status,
      })
      .from(codeAssignments)
      .where(
        and(
          eq(codeAssignments.segmentId, segment.id),
          eq(codeAssignments.codeSlot, codeSlot),
        ),
      )
      .limit(1)
      .for('update')

    if (!assignment || assignment.status !== 'active') {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_NOT_FOUND')
    }

    const result = await deleteAssignmentInLockedSegment(
      tx,
      segment,
      assignment,
    )

    const [segmentRow] = await tx
      .select({ itemId: segments.itemId })
      .from(segments)
      .where(eq(segments.id, segment.id))
      .limit(1)

    if (segmentRow) {
      await touchSegmentItemAndBatch(tx, {
        id: segment.id,
        itemId: segmentRow.itemId,
      })
    }

    return result
  })
}

/** Deletes a replacement batch along with its assignments and restores codes. */
export async function deleteSegmentReplacementBatch(
  segmentId: string,
  batchId: string,
): Promise<ReplacementBatchDeleteResult> {
  return getDb().transaction(async (tx) => {
    const segment = await lockSegmentForReplacement(tx, segmentId)

    const [batch] = await tx
      .select({ id: codeReplacementBatches.id })
      .from(codeReplacementBatches)
      .where(
        and(
          eq(codeReplacementBatches.id, batchId),
          eq(codeReplacementBatches.segmentId, segment.id),
        ),
      )
      .limit(1)

    if (!batch) {
      throwApiError(404, 'SEGMENTS_REPLACEMENT_BATCH_NOT_FOUND')
    }

    const entries = await tx
      .select({ id: codeAssignments.id })
      .from(codeAssignments)
      .where(eq(codeAssignments.replacementBatchId, batch.id))
      .orderBy(desc(codeAssignments.createdAt), desc(codeAssignments.id))

    let deleted = 0

    for (const entry of entries) {
      const assignment = await loadLockedAssignment(tx, segment.id, entry.id)

      if (!assignment) {
        continue
      }

      if (assignment.status === 'active') {
        await deleteAssignmentInLockedSegment(tx, segment, assignment)
      } else {
        await tx
          .delete(codeAssignments)
          .where(eq(codeAssignments.id, assignment.id))
      }

      deleted += 1
    }

    await tx
      .delete(codeReplacementBatches)
      .where(eq(codeReplacementBatches.id, batch.id))

    const [segmentRow] = await tx
      .select({ itemId: segments.itemId })
      .from(segments)
      .where(eq(segments.id, segment.id))
      .limit(1)

    if (segmentRow) {
      await touchSegmentItemAndBatch(tx, {
        id: segment.id,
        itemId: segmentRow.itemId,
      })
    }

    return {
      segmentId: segment.id,
      replacementBatchId: batch.id,
      deleted,
    }
  })
}

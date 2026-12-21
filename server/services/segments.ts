import { and, count, desc, eq, gt } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminBatchRef,
  AdminCodeAssignment,
  AdminProductRef,
  AdminSegmentDetail,
  BatchReplacementResult,
  BatchReplacementResultItem,
  ReplacementCodeResult,
} from '#shared/types/verification-admin'
import {
  MAX_REPLACEMENT_BATCH_CODES,
  type CreateInvalidationInput,
  type ReplaceCodeInput,
} from '#shared/validation/verification-admin'
import { getReserveQuantity } from '#shared/utils/verification'
import { getDb } from '../db'
import {
  batches,
  claims,
  codeAssignments,
  invalidations,
  items,
  productTranslations,
  products,
  segments,
  users,
  verifications,
} from '../db/schema'
import { generateSecurityCode } from '../utils/verification-crypto'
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

  const [
    translations,
    claimCount,
    verificationCount,
    invalidationCount,
    assignments,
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

  const reserveQuantity = getReserveQuantity(row.quantity)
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
    codeQuantity: row.quantity + reserveQuantity,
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
  }
}

type Transaction = Parameters<
  Parameters<ReturnType<typeof getDb>['transaction']>[0]
>[0]

interface LockedSegment {
  id: string
  quantity: number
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
): Promise<{ assignmentId: string; revokedAssignmentId: string | null }> {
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

    const reserveQuantity = getReserveQuantity(segment.quantity)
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
    )

    const securityCode = generateSecurityCode(
      {
        segmentId: segment.id,
        quantity: segment.quantity,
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
    }
  })
}

/**
 * Parses one security code per line. Blank lines and comment lines starting
 * with `//` or `#` are ignored; hyphens and whitespace inside a code are
 * stripped and letters are uppercased, so `x-x-x-x-x-x` and `XXXXXX` both work.
 */
function parseReplacementCodeLines(
  content: string,
): { lineNumber: number; raw: string; code: string }[] {
  const lines = content.split(/\r?\n/)
  const parsed: { lineNumber: number; raw: string; code: string }[] = []

  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = (lines[index] ?? '').trim()

    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      continue
    }

    parsed.push({
      lineNumber: index + 1,
      raw: trimmed,
      code: trimmed.replace(/[\s-]/g, '').toUpperCase(),
    })
  }

  if (parsed.length === 0) {
    throwApiError(400, 'SEGMENTS_NO_REPLACEMENT_CODES')
  }

  if (parsed.length > MAX_REPLACEMENT_BATCH_CODES) {
    throwApiError(400, 'SEGMENTS_TOO_MANY_REPLACEMENT_CODES')
  }

  return parsed
}

/** Replaces many codes in one transaction, reporting each input line. */
export async function replaceSegmentCodesBatch(
  actor: AuthUser,
  segmentId: string,
  content: string,
): Promise<BatchReplacementResult> {
  const parsed = parseReplacementCodeLines(content)

  return getDb().transaction(async (tx) => {
    const segment = await lockSegmentForReplacement(tx, segmentId)
    const reserveQuantity = getReserveQuantity(segment.quantity)
    const used = await loadUsedReserveSlots(tx, segment)
    const results: BatchReplacementResultItem[] = []

    for (const line of parsed) {
      if (!line.code) {
        results.push({
          lineNumber: line.lineNumber,
          input: line.raw,
          status: 'failed',
          unitNumber: null,
          codeSlot: null,
          replacementCode: null,
          assignmentId: null,
          revokedAssignmentId: null,
          errorCode: 'SEGMENTS_INVALID_SECURITY_CODE',
        })
        continue
      }

      const resolution = await resolveSecurityCodeUnit(tx, segment, line.code)

      if (!resolution.ok) {
        results.push({
          lineNumber: line.lineNumber,
          input: line.raw,
          status: 'failed',
          unitNumber: null,
          codeSlot: null,
          replacementCode: null,
          assignmentId: null,
          revokedAssignmentId: null,
          errorCode:
            resolution.failureReason === 'revoked_security_code'
              ? 'SEGMENTS_REVOKED_SECURITY_CODE'
              : 'SEGMENTS_INVALID_SECURITY_CODE',
        })
        continue
      }

      const nextSlot = findNextReserveSlot(
        segment.quantity,
        reserveQuantity,
        used,
      )

      if (nextSlot === null) {
        results.push({
          lineNumber: line.lineNumber,
          input: line.raw,
          status: 'failed',
          unitNumber: resolution.unitNumber,
          codeSlot: null,
          replacementCode: null,
          assignmentId: null,
          revokedAssignmentId: null,
          errorCode: 'SEGMENTS_NO_RESERVE_CODES',
        })
        continue
      }

      const { assignmentId, revokedAssignmentId } = await applyReplacement(
        tx,
        segment,
        actor,
        resolution.unitNumber,
        nextSlot,
      )
      used.add(nextSlot)

      const replacementCode = generateSecurityCode(
        {
          segmentId: segment.id,
          quantity: segment.quantity,
          keyVersion: segment.keyVersion,
          algorithmVersion: segment.algorithmVersion,
        },
        nextSlot,
      )

      results.push({
        lineNumber: line.lineNumber,
        input: line.raw,
        status: 'replaced',
        unitNumber: resolution.unitNumber,
        codeSlot: nextSlot,
        replacementCode,
        assignmentId,
        revokedAssignmentId,
        errorCode: null,
      })
    }

    const replaced = results.filter((item) => item.status === 'replaced').length

    return {
      segmentId: segment.id,
      total: results.length,
      replaced,
      failed: results.length - replaced,
      results,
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

import { and, count, desc, eq, inArray } from 'drizzle-orm'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import { verificationSegmentParamsSchema } from '#shared/validation/verification'
import { getDb, type Database } from '../db'
import {
  claims,
  codeAssignments,
  invalidations,
  items,
  media,
  productTranslations,
  products,
  segments,
  verifications,
} from '../db/schema'
import {
  decryptSecurityCodeSlot,
  isWellFormedSecurityCode,
} from '../utils/verification-crypto'
import { renderMarkdownContent } from '../utils/markdown'
import { buildMediaUrl } from '../utils/r2'
import { issueVerificationProof } from './verification-proofs'

const MAX_PUBLIC_SCAN_DATES = 50

export type VerificationFailureReason =
  | 'invalid_security_code'
  | 'invalid_segment'
  | 'invalidated_segment'
  | 'invalidated_unit'

export type VerificationResult =
  | {
      success: true
      failureReason: null
      claimed: boolean
      verificationToken: string | null
      scanCount: number
      scanDates: string[]
    }
  | { success: false; failureReason: VerificationFailureReason }

export interface VerifySecurityCodeInput {
  segmentId: string
  securityCode: string
  userAgent: string
  userIp: string
}

interface AttemptMetadata {
  userAgent: string
  userIp: string
}

type FailedAttemptRecord = AttemptMetadata & {
  segmentId: string | null
  unitNumber: number | null
  failureReason: VerificationFailureReason
}

async function recordFailedAttempt(
  db: Database,
  attempt: FailedAttemptRecord,
): Promise<VerificationResult> {
  await db.insert(verifications).values({
    ...attempt,
    success: false,
  })

  return { success: false, failureReason: attempt.failureReason }
}

export type CodeResolution =
  | { ok: true; unitNumber: number; codeSlot: number }
  | {
      ok: false
      failureReason:
        | 'invalidated_segment'
        | 'invalid_security_code'
        | 'revoked_security_code'
    }

/**
 * Resolves a known code slot against a loaded segment to its physical unit.
 * Original slots map directly to the same unit number unless that unit has an
 * active reserve assignment; reserve slots resolve only through their active
 * assignment. Revoked assignments and replaced original codes are rejected.
 */
export async function resolveCodeSlotUnit(
  executor: Pick<Database, 'select'>,
  segment: {
    id: string
    quantity: number
    codeQuantity: number
    status: boolean
  },
  codeSlot: number,
): Promise<CodeResolution> {
  if (!segment.status) {
    return { ok: false, failureReason: 'invalidated_segment' }
  }

  if (
    !Number.isSafeInteger(codeSlot) ||
    codeSlot < 1 ||
    codeSlot > segment.codeQuantity
  ) {
    return { ok: false, failureReason: 'invalid_security_code' }
  }

  const [assignment] = await executor
    .select({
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

  if (codeSlot > segment.quantity) {
    if (!assignment) {
      return { ok: false, failureReason: 'invalid_security_code' }
    }

    if (assignment.status === 'revoked') {
      return { ok: false, failureReason: 'revoked_security_code' }
    }

    return {
      ok: true,
      unitNumber: assignment.unitNumber,
      codeSlot,
    }
  }

  // An original slot maps directly to its physical unit. Once that unit has an
  // active reserve assignment, the original code no longer authenticates.
  const [replacement] = await executor
    .select({ id: codeAssignments.id })
    .from(codeAssignments)
    .where(
      and(
        eq(codeAssignments.segmentId, segment.id),
        eq(codeAssignments.unitNumber, codeSlot),
        eq(codeAssignments.status, 'active'),
      ),
    )
    .limit(1)

  if (replacement) {
    return { ok: false, failureReason: 'revoked_security_code' }
  }

  return { ok: true, unitNumber: codeSlot, codeSlot }
}

/**
 * Resolves a security code against a loaded segment to its physical unit and
 * code slot.
 */
export async function resolveSecurityCodeUnit(
  executor: Pick<Database, 'select'>,
  segment: {
    id: string
    quantity: number
    codeQuantity: number
    keyVersion: number
    algorithmVersion: number
    status: boolean
  },
  securityCode: string,
): Promise<CodeResolution> {
  if (!segment.status) {
    return { ok: false, failureReason: 'invalidated_segment' }
  }

  if (!isWellFormedSecurityCode(securityCode, segment.algorithmVersion)) {
    return { ok: false, failureReason: 'invalid_security_code' }
  }

  const codeSlot = decryptSecurityCodeSlot(
    {
      segmentId: segment.id,
      quantity: segment.quantity,
      codeQuantity: segment.codeQuantity,
      keyVersion: segment.keyVersion,
      algorithmVersion: segment.algorithmVersion,
    },
    securityCode,
  )

  return resolveCodeSlotUnit(executor, segment, codeSlot)
}

/**
 * Verifies a security code for a segment and records every attempt. Claiming
 * is independent from verification, so a claimed unit still verifies
 * successfully and reports its claim status and successful scan history. A
 * missing segment is recorded with a null segment reference because the route
 * identity does not resolve to a stored segment.
 */
export async function verifySecurityCode(
  input: VerifySecurityCodeInput,
): Promise<VerificationResult> {
  const db = getDb()
  const metadata: AttemptMetadata = {
    userAgent: input.userAgent,
    userIp: input.userIp,
  }

  const parsedSegmentId = verificationSegmentParamsSchema.safeParse({
    segmentId: input.segmentId,
  })

  if (!parsedSegmentId.success) {
    return recordFailedAttempt(db, {
      ...metadata,
      segmentId: null,
      unitNumber: null,
      failureReason: 'invalid_segment',
    })
  }

  const [segment] = await db
    .select({
      id: segments.id,
      quantity: segments.quantity,
      codeQuantity: segments.codeQuantity,
      keyVersion: segments.keyVersion,
      algorithmVersion: segments.algorithmVersion,
      status: segments.status,
    })
    .from(segments)
    .where(eq(segments.id, parsedSegmentId.data.segmentId))
    .limit(1)

  if (!segment) {
    return recordFailedAttempt(db, {
      ...metadata,
      segmentId: null,
      unitNumber: null,
      failureReason: 'invalid_segment',
    })
  }

  const resolution = await resolveSecurityCodeUnit(
    db,
    segment,
    input.securityCode,
  )

  if (!resolution.ok) {
    // Public verification keeps the documented failure-reason set; replaced or
    // revoked codes surface the default invalid-security-code outcome.
    const failureReason: VerificationFailureReason =
      resolution.failureReason === 'revoked_security_code'
        ? 'invalid_security_code'
        : resolution.failureReason

    return recordFailedAttempt(db, {
      ...metadata,
      segmentId: segment.id,
      unitNumber: null,
      failureReason,
    })
  }

  const unitNumber = resolution.unitNumber
  const codeSlot = resolution.codeSlot

  const [invalidation] = await db
    .select({ id: invalidations.id })
    .from(invalidations)
    .where(
      and(
        eq(invalidations.segmentId, segment.id),
        eq(invalidations.unitNumber, unitNumber),
      ),
    )
    .limit(1)

  if (invalidation) {
    return recordFailedAttempt(db, {
      ...metadata,
      segmentId: segment.id,
      unitNumber,
      failureReason: 'invalidated_unit',
    })
  }

  const [claim] = await db
    .select({ id: claims.id })
    .from(claims)
    .where(
      and(
        eq(claims.segmentId, segment.id),
        eq(claims.unitNumber, unitNumber),
        eq(claims.status, 'active'),
      ),
    )
    .limit(1)

  // Claiming never blocks verification. A claimed unit still verifies and its
  // successful scans remain part of its public scan history.
  await db.insert(verifications).values({
    ...metadata,
    segmentId: segment.id,
    unitNumber,
    success: true,
    failureReason: null,
  })

  const [scanCountRow, scanRows] = await Promise.all([
    db
      .select({ value: count().mapWith(Number) })
      .from(verifications)
      .where(
        and(
          eq(verifications.segmentId, segment.id),
          eq(verifications.unitNumber, unitNumber),
          eq(verifications.success, true),
        ),
      ),
    db
      .select({ attemptedAt: verifications.attemptedAt })
      .from(verifications)
      .where(
        and(
          eq(verifications.segmentId, segment.id),
          eq(verifications.unitNumber, unitNumber),
          eq(verifications.success, true),
        ),
      )
      .orderBy(desc(verifications.attemptedAt), desc(verifications.id))
      .limit(MAX_PUBLIC_SCAN_DATES),
  ])

  return {
    success: true,
    failureReason: null,
    claimed: Boolean(claim),
    verificationToken: claim
      ? null
      : await issueVerificationProof({
          segmentId: segment.id,
          unitNumber,
          codeSlot,
        }),
    scanCount: scanCountRow[0]?.value ?? 0,
    scanDates: scanRows.map((row) => row.attemptedAt.toISOString()),
  }
}

export interface VerificationProductInfo {
  segmentId: string
  active: boolean
  loyaltyProgram: boolean
  /** Rendered Markdown content for the resolved product translation, if any. */
  contentHtml: string | null
  product: {
    id: string
    brand: string
    name: string | null
    locale: SupportedLocale | null
    imageUrl: string | null
    imageAlt: string | null
  }
}

/**
 * Basic public product information resolved through
 * segment → item → product with the active locale → English fallback.
 */
export async function getVerificationProductInfo(
  segmentId: string,
  locale: SupportedLocale,
): Promise<VerificationProductInfo> {
  const db = getDb()

  const [row] = await db
    .select({
      segmentId: segments.id,
      active: segments.status,
      loyaltyProgram: items.loyaltyProgram,
      productId: items.productId,
      brand: products.brand,
      imageKey: media.key,
      imageAlt: media.alt,
    })
    .from(segments)
    .innerJoin(items, eq(segments.itemId, items.id))
    .innerJoin(products, eq(items.productId, products.id))
    .leftJoin(media, eq(products.imageMediaId, media.id))
    .where(eq(segments.id, segmentId))
    .limit(1)

  if (!row) {
    throwApiError(404, 'SEGMENTS_NOT_FOUND')
  }

  const translations = await db
    .select({
      locale: productTranslations.locale,
      name: productTranslations.name,
      content: productTranslations.content,
    })
    .from(productTranslations)
    .where(
      and(
        eq(productTranslations.productId, row.productId),
        inArray(productTranslations.locale, [locale, fallbackLocale]),
      ),
    )

  const activeTranslation = translations.find(
    (translation) => translation.locale === locale,
  )
  const fallbackTranslation = translations.find(
    (translation) => translation.locale === fallbackLocale,
  )
  const resolved = activeTranslation ?? fallbackTranslation ?? null

  return {
    segmentId: row.segmentId,
    active: row.active,
    loyaltyProgram: row.loyaltyProgram,
    contentHtml: renderMarkdownContent(resolved?.content),
    product: {
      id: row.productId,
      brand: row.brand,
      name: resolved?.name ?? null,
      locale: (resolved?.locale as SupportedLocale | undefined) ?? null,
      imageUrl: row.imageKey ? buildMediaUrl(row.imageKey) : null,
      imageAlt: row.imageAlt ?? null,
    },
  }
}

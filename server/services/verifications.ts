import { and, desc, eq, inArray } from 'drizzle-orm'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import { getCodeQuantity } from '#shared/utils/verification'
import { verificationSegmentParamsSchema } from '#shared/validation/verification'
import { getDb, type Database } from '../db'
import {
  claims,
  invalidations,
  items,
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
  | { ok: true; unitNumber: number }
  | {
      ok: false
      failureReason: 'invalidated_segment' | 'invalid_security_code'
    }

/**
 * Resolves a security code against a loaded segment to its physical unit.
 * Reserve code slots remain unresolved until reserve-code assignments exist.
 */
export function resolveSecurityCodeUnit(
  segment: {
    id: string
    quantity: number
    keyVersion: number
    algorithmVersion: number
    status: boolean
  },
  securityCode: string,
): CodeResolution {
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
      keyVersion: segment.keyVersion,
      algorithmVersion: segment.algorithmVersion,
    },
    securityCode,
  )
  const codeQuantity = getCodeQuantity(segment.quantity)

  if (codeSlot < 1 || codeSlot > codeQuantity) {
    return { ok: false, failureReason: 'invalid_security_code' }
  }

  // Original code slots map directly to physical unit numbers. Reserve code
  // slots require an active code assignment, which will be added with reserve
  // code replacement; until then they do not resolve to a physical unit.
  if (codeSlot > segment.quantity) {
    return { ok: false, failureReason: 'invalid_security_code' }
  }

  return { ok: true, unitNumber: codeSlot }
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

  const resolution = resolveSecurityCodeUnit(segment, input.securityCode)

  if (!resolution.ok) {
    return recordFailedAttempt(db, {
      ...metadata,
      segmentId: segment.id,
      unitNumber: null,
      failureReason: resolution.failureReason,
    })
  }

  const unitNumber = resolution.unitNumber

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
      and(eq(claims.segmentId, segment.id), eq(claims.unitNumber, unitNumber)),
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

  const scanRows = await db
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

  return {
    success: true,
    failureReason: null,
    claimed: Boolean(claim),
    scanCount: scanRows.length,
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
    })
    .from(segments)
    .innerJoin(items, eq(segments.itemId, items.id))
    .innerJoin(products, eq(items.productId, products.id))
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
    },
  }
}

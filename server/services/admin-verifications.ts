import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  lte,
  or,
  sql,
  type SQL,
} from 'drizzle-orm'
import { alias, type AnyPgColumn } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type {
  AdminBatchRef,
  AdminClaim,
  AdminInvalidation,
  AdminProductRef,
  AdminSegmentRef,
  AdminVerification,
  InvalidationReason,
} from '#shared/types/verification-admin'
import type { PaginatedResult } from '#shared/types/pagination'
import type {
  ClaimListQuery,
  InvalidationListQuery,
  VerificationExportQuery,
  VerificationListQuery,
} from '#shared/validation/verification-admin'
import { getDb } from '../db'
import {
  batches,
  claims,
  invalidations,
  items,
  productTranslations,
  products,
  segments,
  users,
  verifications,
} from '../db/schema'

interface ProductJoinRow {
  productId: string | null
  productBrand: string | null
  productName: string | null
}

function toProductRef(row: ProductJoinRow): AdminProductRef | null {
  if (!row.productId || !row.productBrand || !row.productName) {
    return null
  }

  return {
    id: row.productId,
    name: row.productName,
    brand: row.productBrand,
  }
}

function toBatchRef(row: {
  batchId: string | null
  batchLabel: string | null
  batchNumber: number | null
  batchStatus: boolean | null
}): AdminBatchRef | null {
  if (!row.batchId || !row.batchLabel || row.batchNumber === null) {
    return null
  }

  return {
    id: row.batchId,
    label: row.batchLabel,
    batchNumber: row.batchNumber,
    status: row.batchStatus ?? true,
  }
}

function toSegmentRef(row: {
  segmentId: string | null
  segmentQuantity: number | null
  segmentKeyVersion: number | null
  segmentAlgorithmVersion: number | null
  segmentStatus: boolean | null
  segmentItemId: string | null
}): AdminSegmentRef | null {
  if (
    !row.segmentId ||
    row.segmentQuantity === null ||
    row.segmentKeyVersion === null ||
    row.segmentAlgorithmVersion === null ||
    !row.segmentItemId
  ) {
    return null
  }

  return {
    id: row.segmentId,
    quantity: row.segmentQuantity,
    keyVersion: row.segmentKeyVersion,
    algorithmVersion: row.segmentAlgorithmVersion,
    status: row.segmentStatus ?? true,
    itemId: row.segmentItemId,
  }
}

const productTranslationActive = alias(
  productTranslations,
  'admin_product_active',
)
const productTranslationFallback = alias(
  productTranslations,
  'admin_product_fallback',
)

function productNameColumn() {
  return sql<
    string | null
  >`coalesce(${productTranslationActive.name}, ${productTranslationFallback.name})`
}

function dateRangeConditions(
  column: AnyPgColumn,
  from?: string,
  to?: string,
): SQL[] {
  const conditions: SQL[] = []

  if (from) {
    conditions.push(gte(column, new Date(`${from}T00:00:00.000Z`)))
  }

  if (to) {
    conditions.push(lte(column, new Date(`${to}T23:59:59.999Z`)))
  }

  return conditions
}

/** Escapes LIKE wildcards so user search terms match literally. */
function searchPattern(search: string): string {
  return `%${search.replace(/[\\%_]/g, (character) => `\\${character}`)}%`
}

type VerificationFilterQuery = Pick<
  VerificationExportQuery,
  | 'segmentId'
  | 'productId'
  | 'batchId'
  | 'success'
  | 'failureReason'
  | 'from'
  | 'to'
>

function verificationConditions(
  query: VerificationFilterQuery,
  includeFilters = true,
): SQL[] {
  if (!includeFilters) {
    return []
  }

  const conditions: SQL[] = []

  if (query.segmentId) {
    conditions.push(eq(verifications.segmentId, query.segmentId))
  }
  if (query.productId) {
    conditions.push(eq(products.id, query.productId))
  }
  if (query.batchId) {
    conditions.push(eq(batches.id, query.batchId))
  }
  if (query.success !== undefined) {
    conditions.push(eq(verifications.success, query.success))
  }
  if (query.failureReason) {
    conditions.push(eq(verifications.failureReason, query.failureReason))
  }
  conditions.push(
    ...dateRangeConditions(verifications.attemptedAt, query.from, query.to),
  )

  return conditions
}

function verificationRowsQuery(locale: SupportedLocale, conditions: SQL[]) {
  return getDb()
    .select({
      id: verifications.id,
      segmentId: verifications.segmentId,
      unitNumber: verifications.unitNumber,
      success: verifications.success,
      failureReason: verifications.failureReason,
      attemptedAt: verifications.attemptedAt,
      userAgent: verifications.userAgent,
      userIp: verifications.userIp,
      productId: products.id,
      productBrand: products.brand,
      productName: productNameColumn(),
      batchId: batches.id,
      batchLabel: batches.label,
      batchNumber: batches.batchNumber,
      batchStatus: batches.status,
      segmentRefId: segments.id,
      segmentQuantity: segments.quantity,
      segmentKeyVersion: segments.keyVersion,
      segmentAlgorithmVersion: segments.algorithmVersion,
      segmentStatus: segments.status,
      segmentItemId: segments.itemId,
    })
    .from(verifications)
    .leftJoin(segments, eq(verifications.segmentId, segments.id))
    .leftJoin(items, eq(segments.itemId, items.id))
    .leftJoin(batches, eq(items.batchId, batches.id))
    .leftJoin(products, eq(items.productId, products.id))
    .leftJoin(
      productTranslationActive,
      and(
        eq(productTranslationActive.productId, products.id),
        eq(productTranslationActive.locale, locale),
      ),
    )
    .leftJoin(
      productTranslationFallback,
      and(
        eq(productTranslationFallback.productId, products.id),
        eq(productTranslationFallback.locale, fallbackLocale),
      ),
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(verifications.attemptedAt), desc(verifications.id))
}

interface VerificationRow {
  id: string
  segmentId: string | null
  unitNumber: number | null
  success: boolean
  failureReason: AdminVerification['failureReason']
  attemptedAt: Date
  userAgent: string
  userIp: string
  productId: string | null
  productBrand: string | null
  productName: string | null
  batchId: string | null
  batchLabel: string | null
  batchNumber: number | null
  batchStatus: boolean | null
  segmentRefId: string | null
  segmentQuantity: number | null
  segmentKeyVersion: number | null
  segmentAlgorithmVersion: number | null
  segmentStatus: boolean | null
  segmentItemId: string | null
}

function toAdminVerification(row: VerificationRow): AdminVerification {
  return {
    id: row.id,
    segmentId: row.segmentId,
    unitNumber: row.unitNumber,
    success: row.success,
    failureReason: row.failureReason,
    attemptedAt: row.attemptedAt.toISOString(),
    userAgent: row.userAgent,
    userIp: row.userIp,
    product: toProductRef({
      productId: row.productId,
      productBrand: row.productBrand,
      productName: row.productName,
    }),
    batch: toBatchRef({
      batchId: row.batchId,
      batchLabel: row.batchLabel,
      batchNumber: row.batchNumber,
      batchStatus: row.batchStatus,
    }),
    segment: toSegmentRef({
      segmentId: row.segmentRefId,
      segmentQuantity: row.segmentQuantity,
      segmentKeyVersion: row.segmentKeyVersion,
      segmentAlgorithmVersion: row.segmentAlgorithmVersion,
      segmentStatus: row.segmentStatus,
      segmentItemId: row.segmentItemId,
    }),
  }
}

function verificationCountQuery(conditions: SQL[]) {
  return getDb()
    .select({ total: count() })
    .from(verifications)
    .leftJoin(segments, eq(verifications.segmentId, segments.id))
    .leftJoin(items, eq(segments.itemId, items.id))
    .leftJoin(batches, eq(items.batchId, batches.id))
    .leftJoin(products, eq(items.productId, products.id))
    .where(conditions.length ? and(...conditions) : undefined)
}

export async function listAdminVerifications(
  query: VerificationListQuery,
): Promise<PaginatedResult<AdminVerification>> {
  const conditions = verificationConditions(query)
  const [countRow, rows] = await Promise.all([
    verificationCountQuery(conditions),
    verificationRowsQuery(query.locale, conditions)
      .limit(query.limit)
      .offset(query.offset),
  ])

  return {
    items: rows.map(toAdminVerification),
    total: countRow[0]?.total ?? 0,
    offset: query.offset,
    limit: query.limit,
  }
}

export async function exportAdminVerifications(
  query: VerificationExportQuery,
): Promise<AdminVerification[]> {
  const conditions =
    query.scope === 'filtered'
      ? verificationConditions(query)
      : verificationConditions({ segmentId: query.segmentId })

  const rows = await verificationRowsQuery(query.locale, conditions)

  return rows.map(toAdminVerification)
}

interface ClaimJoinRow {
  id: string
  segmentId: string
  unitNumber: number
  pointsAwarded: number
  claimedAt: Date
  customerId: string
  customerPhone: string
  customerFullName: string | null
  customerStatus: 'active' | 'suspended' | 'disabled'
  customerRegistrationStatus: 'provisional' | 'registered'
  customerAvailablePoints: number
  status: 'active' | 'revoked'
  revokedAt: Date | null
  revocationReason: string | null
  revokerId: string | null
  revokerEmail: string | null
  revokerFullName: string | null
  productId: string | null
  productBrand: string | null
  productName: string | null
  batchId: string | null
  batchLabel: string | null
  batchNumber: number | null
  batchStatus: boolean | null
  segmentRefId: string | null
  segmentQuantity: number | null
  segmentKeyVersion: number | null
  segmentAlgorithmVersion: number | null
  segmentStatus: boolean | null
  segmentItemId: string | null
}

function toAdminClaim(row: ClaimJoinRow): AdminClaim {
  return {
    id: row.id,
    segmentId: row.segmentId,
    unitNumber: row.unitNumber,
    pointsAwarded: row.pointsAwarded,
    claimedAt: row.claimedAt.toISOString(),
    status: row.status,
    revokedAt: row.revokedAt?.toISOString() ?? null,
    revokedBy: row.revokerId
      ? {
          id: row.revokerId,
          email: row.revokerEmail,
          fullName: row.revokerFullName,
        }
      : null,
    revocationReason: row.revocationReason,
    customer: {
      id: row.customerId,
      phone: row.customerPhone,
      fullName: row.customerFullName,
      status: row.customerStatus,
      registrationStatus: row.customerRegistrationStatus,
      availablePoints: row.customerAvailablePoints,
    },
    product: toProductRef({
      productId: row.productId,
      productBrand: row.productBrand,
      productName: row.productName,
    }),
    batch: toBatchRef({
      batchId: row.batchId,
      batchLabel: row.batchLabel,
      batchNumber: row.batchNumber,
      batchStatus: row.batchStatus,
    }),
    segment: toSegmentRef({
      segmentId: row.segmentRefId,
      segmentQuantity: row.segmentQuantity,
      segmentKeyVersion: row.segmentKeyVersion,
      segmentAlgorithmVersion: row.segmentAlgorithmVersion,
      segmentStatus: row.segmentStatus,
      segmentItemId: row.segmentItemId,
    }),
  }
}

const claimRevoker = alias(users, 'claim_revoker')

const claimSelect = {
  id: claims.id,
  segmentId: claims.segmentId,
  unitNumber: claims.unitNumber,
  pointsAwarded: claims.pointsAwarded,
  claimedAt: claims.claimedAt,
  status: claims.status,
  revokedAt: claims.revokedAt,
  revocationReason: claims.revocationReason,
  revokerId: claimRevoker.id,
  revokerEmail: claimRevoker.email,
  revokerFullName: claimRevoker.fullName,
  customerId: users.id,
  customerPhone: users.phone,
  customerFullName: users.fullName,
  customerStatus: users.status,
  customerRegistrationStatus: users.registrationStatus,
  customerAvailablePoints: users.availablePoints,
  productId: products.id,
  productBrand: products.brand,
  productName: productNameColumn(),
  batchId: batches.id,
  batchLabel: batches.label,
  batchNumber: batches.batchNumber,
  batchStatus: batches.status,
  segmentRefId: segments.id,
  segmentQuantity: segments.quantity,
  segmentKeyVersion: segments.keyVersion,
  segmentAlgorithmVersion: segments.algorithmVersion,
  segmentStatus: segments.status,
  segmentItemId: segments.itemId,
}

function claimsBaseQuery(locale: SupportedLocale) {
  return getDb()
    .select(claimSelect)
    .from(claims)
    .innerJoin(users, eq(claims.customerId, users.id))
    .leftJoin(claimRevoker, eq(claims.revokedBy, claimRevoker.id))
    .leftJoin(segments, eq(claims.segmentId, segments.id))
    .leftJoin(items, eq(segments.itemId, items.id))
    .leftJoin(batches, eq(items.batchId, batches.id))
    .leftJoin(products, eq(items.productId, products.id))
    .leftJoin(
      productTranslationActive,
      and(
        eq(productTranslationActive.productId, products.id),
        eq(productTranslationActive.locale, locale),
      ),
    )
    .leftJoin(
      productTranslationFallback,
      and(
        eq(productTranslationFallback.productId, products.id),
        eq(productTranslationFallback.locale, fallbackLocale),
      ),
    )
}

export async function listAdminClaims(
  query: ClaimListQuery,
): Promise<AdminClaim[]> {
  const conditions: SQL[] = []

  if (query.segmentId) {
    conditions.push(eq(claims.segmentId, query.segmentId))
  }
  if (query.productId) {
    conditions.push(eq(products.id, query.productId))
  }
  if (query.batchId) {
    conditions.push(eq(batches.id, query.batchId))
  }
  if (query.status) {
    conditions.push(eq(claims.status, query.status))
  }
  if (query.search) {
    const pattern = searchPattern(query.search)
    conditions.push(
      or(ilike(users.phone, pattern), ilike(users.fullName, pattern)) as SQL,
    )
  }
  conditions.push(
    ...dateRangeConditions(claims.claimedAt, query.from, query.to),
  )

  const rows = await claimsBaseQuery(query.locale)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(claims.claimedAt), desc(claims.id))
    .limit(query.limit)

  return rows.map((row) => toAdminClaim(row as ClaimJoinRow))
}

export async function getAdminClaim(
  claimId: string,
  locale: SupportedLocale,
): Promise<AdminClaim | null> {
  const [row] = await claimsBaseQuery(locale)
    .where(eq(claims.id, claimId))
    .limit(1)

  return row ? toAdminClaim(row as ClaimJoinRow) : null
}

const invalidationCreator = alias(users, 'invalidation_creator')

const invalidationSelect = {
  id: invalidations.id,
  segmentId: invalidations.segmentId,
  unitNumber: invalidations.unitNumber,
  reason: invalidations.reason,
  notes: invalidations.notes,
  createdAt: invalidations.createdAt,
  creatorId: invalidationCreator.id,
  creatorEmail: invalidationCreator.email,
  creatorFullName: invalidationCreator.fullName,
  productId: products.id,
  productBrand: products.brand,
  productName: productNameColumn(),
  batchId: batches.id,
  batchLabel: batches.label,
  batchNumber: batches.batchNumber,
  batchStatus: batches.status,
  segmentRefId: segments.id,
  segmentQuantity: segments.quantity,
  segmentKeyVersion: segments.keyVersion,
  segmentAlgorithmVersion: segments.algorithmVersion,
  segmentStatus: segments.status,
  segmentItemId: segments.itemId,
}

interface InvalidationJoinRow {
  id: string
  segmentId: string
  unitNumber: number
  reason: InvalidationReason
  notes: string | null
  createdAt: Date
  creatorId: string | null
  creatorEmail: string | null
  creatorFullName: string | null
  productId: string | null
  productBrand: string | null
  productName: string | null
  batchId: string | null
  batchLabel: string | null
  batchNumber: number | null
  batchStatus: boolean | null
  segmentRefId: string | null
  segmentQuantity: number | null
  segmentKeyVersion: number | null
  segmentAlgorithmVersion: number | null
  segmentStatus: boolean | null
  segmentItemId: string | null
}

function toAdminInvalidation(row: InvalidationJoinRow): AdminInvalidation {
  return {
    id: row.id,
    segmentId: row.segmentId,
    unitNumber: row.unitNumber,
    reason: row.reason,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    createdBy: row.creatorId
      ? {
          id: row.creatorId,
          email: row.creatorEmail,
          fullName: row.creatorFullName,
        }
      : null,
    product: toProductRef({
      productId: row.productId,
      productBrand: row.productBrand,
      productName: row.productName,
    }),
    batch: toBatchRef({
      batchId: row.batchId,
      batchLabel: row.batchLabel,
      batchNumber: row.batchNumber,
      batchStatus: row.batchStatus,
    }),
    segment: toSegmentRef({
      segmentId: row.segmentRefId,
      segmentQuantity: row.segmentQuantity,
      segmentKeyVersion: row.segmentKeyVersion,
      segmentAlgorithmVersion: row.segmentAlgorithmVersion,
      segmentStatus: row.segmentStatus,
      segmentItemId: row.segmentItemId,
    }),
  }
}

function invalidationBaseQuery(locale: SupportedLocale) {
  return getDb()
    .select(invalidationSelect)
    .from(invalidations)
    .leftJoin(
      invalidationCreator,
      eq(invalidations.createdBy, invalidationCreator.id),
    )
    .leftJoin(segments, eq(invalidations.segmentId, segments.id))
    .leftJoin(items, eq(segments.itemId, items.id))
    .leftJoin(batches, eq(items.batchId, batches.id))
    .leftJoin(products, eq(items.productId, products.id))
    .leftJoin(
      productTranslationActive,
      and(
        eq(productTranslationActive.productId, products.id),
        eq(productTranslationActive.locale, locale),
      ),
    )
    .leftJoin(
      productTranslationFallback,
      and(
        eq(productTranslationFallback.productId, products.id),
        eq(productTranslationFallback.locale, fallbackLocale),
      ),
    )
}

export async function listAdminInvalidations(
  query: InvalidationListQuery,
): Promise<AdminInvalidation[]> {
  const conditions: SQL[] = []

  if (query.segmentId) {
    conditions.push(eq(invalidations.segmentId, query.segmentId))
  }
  if (query.productId) {
    conditions.push(eq(products.id, query.productId))
  }
  if (query.batchId) {
    conditions.push(eq(batches.id, query.batchId))
  }
  if (query.reason) {
    conditions.push(eq(invalidations.reason, query.reason))
  }
  if (query.search) {
    const pattern = searchPattern(query.search)
    conditions.push(
      or(
        ilike(invalidations.notes, pattern),
        sql`${invalidations.unitNumber}::text ILIKE ${pattern}` as SQL,
      ) as SQL,
    )
  }
  conditions.push(
    ...dateRangeConditions(invalidations.createdAt, query.from, query.to),
  )

  const rows = await invalidationBaseQuery(query.locale)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(invalidations.createdAt), desc(invalidations.id))
    .limit(query.limit)

  return rows.map((row) => toAdminInvalidation(row as InvalidationJoinRow))
}

export async function getAdminInvalidation(
  invalidationId: string,
  locale: SupportedLocale,
): Promise<AdminInvalidation | null> {
  const [row] = await invalidationBaseQuery(locale)
    .where(eq(invalidations.id, invalidationId))
    .limit(1)

  return row ? toAdminInvalidation(row as InvalidationJoinRow) : null
}

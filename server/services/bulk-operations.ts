import { and, desc, eq, sql } from 'drizzle-orm'
import type { AuthUser } from '#shared/types/auth'
import type {
  BulkOperationResult,
  BulkOperationResultItem,
  BulkProcessType,
} from '#shared/types/bulk'
import { bulkProcessDefinitions, bulkProcessTypes } from '#shared/config/bulk'
import type { Permission } from '#shared/permissions'
import { MAX_BULK_OPERATION_LINES } from '#shared/validation/verification-admin'
import { getDb } from '../db'
import {
  claims,
  codeReplacementBatches,
  invalidations,
  segments,
} from '../db/schema'
import { parseCsvRows } from '../utils/csv'
import { assertPermission } from '../utils/auth'
import { revokeClaim, unrevokeClaim } from './claims'
import {
  createUnitInvalidation,
  deleteInvalidation,
  deleteReplacementByCode,
  replaceSegmentCode,
} from './segments'
import { resolveSecurityCodeUnit } from './verifications'

const INVALIDATION_REASONS = [
  'stolen',
  'excessive_scans',
  'suspected_counterfeit',
  'manual',
] as const

const BULK_COLUMNS = [
  'processType',
  'reason',
  'notes',
  'units',
  'segmentId',
] as const

type BulkColumn = (typeof BULK_COLUMNS)[number]

interface BulkRow {
  lineNumber: number
  raw: string
  values: Record<BulkColumn, string>
}

interface ParsedBulkTable {
  rows: BulkRow[]
  columns: Set<BulkColumn>
}

function normalizeHeaderKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, '')
}

function normalizeColumnKey(key: string): BulkColumn | null {
  switch (normalizeHeaderKey(key)) {
    case 'processtype':
    case 'process':
    case 'action':
      return 'processType'
    case 'segmentid':
    case 'segment':
    case 'resourceid':
    case 'resource':
      return 'segmentId'
    case 'reason':
      return 'reason'
    case 'notes':
    case 'note':
      return 'notes'
    case 'units':
    case 'unit':
    case 'item':
    case 'items':
    case 'code':
    case 'codes':
    case 'securitycode':
    case 'securitycodes':
      return 'units'
    default:
      return null
  }
}

function parseBulkTable(content: string): ParsedBulkTable {
  const sourceRows = parseCsvRows(content)

  if (sourceRows.length === 0) {
    throwApiError(400, 'BULK_FILE_EMPTY')
  }

  const headerRow = sourceRows[0]!
  const indexes = new Map<BulkColumn, number>()

  headerRow.values.forEach((value, index) => {
    const key = normalizeColumnKey(value)

    if (key && !indexes.has(key)) {
      indexes.set(key, index)
    }
  })

  if (indexes.size === 0) {
    throwApiError(400, 'BULK_INVALID_HEADER')
  }

  const dataSourceRows = sourceRows.slice(1)

  if (dataSourceRows.length === 0) {
    throwApiError(400, 'BULK_FILE_EMPTY')
  }

  if (dataSourceRows.length > MAX_BULK_OPERATION_LINES) {
    throwApiError(400, 'BULK_TOO_MANY_LINES')
  }

  const rows = dataSourceRows.map((row) => {
    const values = Object.fromEntries(
      BULK_COLUMNS.map((column) => [column, '']),
    ) as Record<BulkColumn, string>

    for (const [column, index] of indexes) {
      values[column] = (row.values[index] ?? '').trim()
    }

    return {
      lineNumber: row.lineNumber,
      raw: row.raw,
      values,
    }
  })

  return { rows, columns: new Set(indexes.keys()) }
}

function normalizeProcessType(value: string): BulkProcessType | null {
  const snake = value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  const aliases: Record<string, BulkProcessType> = {
    replace_codes: 'replace',
    remove_replacements: 'remove_replacement',
    delete_invalidations: 'delete_invalidation',
    revoke_claims: 'revoke_claim',
  }
  const normalized = aliases[snake] ?? snake

  return bulkProcessTypes.includes(normalized as BulkProcessType)
    ? (normalized as BulkProcessType)
    : null
}

function normalizeSecurityCode(value: string): string {
  return value.replace(/[\s-]/g, '').toUpperCase()
}

function errorCodeOf(error: unknown): string | null {
  const candidate = error as {
    data?: { code?: unknown }
    statusCode?: number
  } | null
  const code = candidate?.data?.code

  return typeof code === 'string' ? code : null
}

function mapActionErrorCode(
  processType: BulkProcessType,
  errorCode: string,
): string {
  if (
    processType === 'replace' &&
    errorCode === 'SEGMENTS_INVALID_SECURITY_CODE'
  ) {
    return 'SEGMENTS_REPLACE_CODE_NOT_FOUND'
  }

  if (
    processType === 'remove_replacement' &&
    (errorCode === 'SEGMENTS_REPLACEMENT_NOT_ACTIVE' ||
      errorCode === 'SEGMENTS_INVALID_SECURITY_CODE' ||
      errorCode === 'SEGMENTS_UNIT_INVALID')
  ) {
    return 'SEGMENTS_REPLACEMENT_NOT_FOUND'
  }

  if (
    processType === 'invalidate' &&
    errorCode === 'INVALIDATIONS_INVALID_SECURITY_CODE'
  ) {
    return 'INVALIDATIONS_CODE_NOT_FOUND'
  }

  if (
    processType === 'delete_invalidation' &&
    errorCode === 'INVALIDATIONS_INVALID_SECURITY_CODE'
  ) {
    return 'INVALIDATIONS_CODE_NOT_FOUND'
  }

  if (
    (processType === 'revoke_claim' || processType === 'unrevoke_claim') &&
    (errorCode === 'CLAIMS_INVALID_SECURITY_CODE' ||
      errorCode === 'CLAIMS_SEGMENT_INVALID')
  ) {
    return 'CLAIMS_CODE_NOT_FOUND'
  }

  return errorCode
}

async function resolveSegmentUnit(
  segmentId: string,
  rawSecurityCode: string,
  invalidCodeError: string,
): Promise<number> {
  const db = getDb()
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
    .where(eq(segments.id, segmentId))
    .limit(1)

  if (!segment) {
    throwApiError(404, 'SEGMENTS_NOT_FOUND')
  }

  const resolution = await resolveSecurityCodeUnit(
    db,
    segment,
    normalizeSecurityCode(rawSecurityCode),
  )

  if (!resolution.ok) {
    if (resolution.failureReason === 'invalidated_segment') {
      throwApiError(409, 'SEGMENTS_INACTIVE')
    }

    throwApiError(400, invalidCodeError)
  }

  return resolution.unitNumber
}

function permissionFor(processType: BulkProcessType): Permission {
  return bulkProcessDefinitions[processType].permissions[0]!
}

function failedResult(
  processType: BulkProcessType | null,
  lineNumber: number,
  input: string,
  errorCode: string,
): BulkOperationResultItem {
  return {
    lineNumber,
    processType,
    input,
    status: 'failed',
    resourceId: null,
    outputCode: null,
    points: null,
    succeededCount: null,
    skippedCount: null,
    errorCode,
  }
}

interface BulkContext {
  replacementBatches: Map<string, string>
}

async function getReplacementBatchId(
  context: BulkContext,
  segmentId: string,
  actor: AuthUser,
): Promise<string> {
  const existing = context.replacementBatches.get(segmentId)

  if (existing) {
    return existing
  }

  const [created] = await getDb()
    .insert(codeReplacementBatches)
    .values({ segmentId, createdBy: actor.id })
    .returning({ id: codeReplacementBatches.id })

  if (!created) {
    throw new Error('Inserting the replacement batch returned no row.')
  }

  context.replacementBatches.set(segmentId, created.id)

  return created.id
}

async function processItemAction(
  actor: AuthUser,
  context: BulkContext,
  processType: BulkProcessType,
  row: BulkRow,
  item: string,
): Promise<BulkOperationResultItem> {
  const segmentId = row.values.segmentId ?? ''
  const lineNumber = row.lineNumber

  try {
    if (processType === 'replace') {
      const replacementBatchId = await getReplacementBatchId(
        context,
        segmentId,
        actor,
      )
      const result = await replaceSegmentCode(
        actor,
        segmentId,
        { securityCode: normalizeSecurityCode(item) },
        replacementBatchId,
      )

      return {
        lineNumber,
        processType,
        input: item,
        status: 'success',
        resourceId: result.assignmentId,
        outputCode: result.securityCode,
        points: null,
        succeededCount: null,
        skippedCount: null,
        errorCode: null,
      }
    }

    if (processType === 'remove_replacement') {
      const result = await deleteReplacementByCode(segmentId, item)

      return {
        lineNumber,
        processType,
        input: item,
        status: 'success',
        resourceId: result.assignmentId,
        outputCode: result.restoredSecurityCode,
        points: null,
        succeededCount: null,
        skippedCount: null,
        errorCode: null,
      }
    }

    if (processType === 'invalidate') {
      const reason = row.values.reason as (typeof INVALIDATION_REASONS)[number]

      if (!INVALIDATION_REASONS.includes(reason)) {
        throwApiError(400, 'INVALIDATIONS_REASON_INVALID')
      }

      const result = await createUnitInvalidation(actor, segmentId, {
        securityCode: normalizeSecurityCode(item),
        reason,
        notes: row.values.notes || null,
      })

      return {
        lineNumber,
        processType,
        input: item,
        status: 'success',
        resourceId: result.id,
        outputCode: null,
        points: null,
        succeededCount: null,
        skippedCount: null,
        errorCode: null,
      }
    }

    if (processType === 'delete_invalidation') {
      const unitNumber = await resolveSegmentUnit(
        segmentId,
        item,
        'INVALIDATIONS_INVALID_SECURITY_CODE',
      )
      const [invalidation] = await getDb()
        .select({ id: invalidations.id })
        .from(invalidations)
        .where(
          and(
            eq(invalidations.segmentId, segmentId),
            eq(invalidations.unitNumber, unitNumber),
          ),
        )
        .limit(1)

      if (!invalidation) {
        throwApiError(404, 'INVALIDATIONS_NOT_FOUND')
      }

      await deleteInvalidation(invalidation.id)

      return {
        lineNumber,
        processType,
        input: item,
        status: 'success',
        resourceId: invalidation.id,
        outputCode: null,
        points: null,
        succeededCount: null,
        skippedCount: null,
        errorCode: null,
      }
    }

    const unitNumber = await resolveSegmentUnit(
      segmentId,
      item,
      'CLAIMS_INVALID_SECURITY_CODE',
    )

    if (processType === 'revoke_claim') {
      const [claim] = await getDb()
        .select({ id: claims.id })
        .from(claims)
        .where(
          and(
            eq(claims.segmentId, segmentId),
            eq(claims.unitNumber, unitNumber),
            eq(claims.status, 'active'),
          ),
        )
        .limit(1)

      if (!claim) {
        throwApiError(404, 'CLAIMS_NOT_FOUND')
      }

      const result = await revokeClaim(
        actor,
        claim.id,
        row.values.reason || null,
      )

      return {
        lineNumber,
        processType,
        input: item,
        status: 'success',
        resourceId: result.claimId,
        outputCode: null,
        points: result.pointsReversed,
        succeededCount: null,
        skippedCount: null,
        errorCode: null,
      }
    }

    // unrevoke_claim
    const [claim] = await getDb()
      .select({ id: claims.id, status: claims.status })
      .from(claims)
      .where(
        and(eq(claims.segmentId, segmentId), eq(claims.unitNumber, unitNumber)),
      )
      .orderBy(desc(claims.claimedAt), desc(claims.id))
      .limit(1)

    if (!claim) {
      throwApiError(404, 'CLAIMS_NOT_FOUND')
    }

    if (claim.status !== 'revoked') {
      throwApiError(409, 'CLAIMS_NOT_REVOKED')
    }

    const result = await unrevokeClaim(actor, claim.id)

    return {
      lineNumber,
      processType,
      input: item,
      status: 'success',
      resourceId: result.claimId,
      outputCode: null,
      points: result.pointsRestored,
      succeededCount: null,
      skippedCount: null,
      errorCode: null,
    }
  } catch (error) {
    const codeValue = errorCodeOf(error)

    if (!codeValue) {
      throw error
    }

    return failedResult(
      processType,
      lineNumber,
      item,
      mapActionErrorCode(processType, codeValue),
    )
  }
}

function failedRowsForConfig(
  rows: BulkRow[],
  processType: BulkProcessType | null,
  configRow: BulkRow,
  errorCode: string,
): BulkOperationResultItem[] {
  const unitRows = rows.filter((row) => row.values.units.trim())

  if (unitRows.length === 0) {
    return [
      failedResult(processType, configRow.lineNumber, configRow.raw, errorCode),
    ]
  }

  return unitRows.map((row) =>
    failedResult(
      processType,
      row.lineNumber,
      row.values.units.trim(),
      errorCode,
    ),
  )
}

async function processConfiguredBulk(
  actor: AuthUser,
  context: BulkContext,
  processType: BulkProcessType,
  configRow: BulkRow,
  rows: BulkRow[],
): Promise<BulkOperationResultItem[]> {
  const definition = bulkProcessDefinitions[processType]
  const segmentId = configRow.values.segmentId
  const reason = configRow.values.reason
  const notes = configRow.values.notes

  try {
    assertPermission(actor, permissionFor(processType))
  } catch (error) {
    const errorCode = errorCodeOf(error) ?? 'AUTH_FORBIDDEN'

    return failedRowsForConfig(rows, processType, configRow, errorCode)
  }

  const unitRows = rows.filter((row) => row.values.units.trim() !== '')

  if (unitRows.length === 0) {
    return [
      failedResult(
        processType,
        configRow.lineNumber,
        configRow.raw,
        'BULK_MISSING_FIELDS',
      ),
    ]
  }

  if (
    !definition.usesItem ||
    !segmentId ||
    (processType === 'invalidate' && !reason)
  ) {
    return unitRows.map((row) =>
      failedResult(
        processType,
        row.lineNumber,
        row.values.units.trim(),
        'BULK_MISSING_FIELDS',
      ),
    )
  }

  if (notes.length > 1_000 || reason.length > 500) {
    return failedRowsForConfig(
      unitRows,
      processType,
      configRow,
      'BULK_INVALID_CONFIG',
    )
  }

  const results: BulkOperationResultItem[] = []

  for (const row of unitRows) {
    const unit = row.values.units.trim()

    results.push(
      await processItemAction(
        actor,
        context,
        processType,
        {
          lineNumber: row.lineNumber,
          raw: row.raw,
          values: {
            ...row.values,
            processType: configRow.values.processType,
            segmentId,
            reason,
            notes,
            units: unit,
          },
        },
        unit,
      ),
    )
  }

  return results
}

/**
 * Unified CSV bulk processor. Row 1 holds column names
 * (`processType`, `reason`, `notes`, `units`, `segmentId`, in any order).
 * Row 2 is the single configuration record for the single-value columns;
 * `units` is read from row 2 downward, one security code per row.
 */
export async function processBulkOperations(
  actor: AuthUser,
  content: string,
): Promise<BulkOperationResult> {
  const table = parseBulkTable(content)
  const configRow = table.rows[0]!

  if (!table.columns.has('processType') || !table.columns.has('segmentId')) {
    throwApiError(400, 'BULK_INVALID_HEADER')
  }

  let results: BulkOperationResultItem[]
  const rawProcessType = configRow.values.processType

  if (!rawProcessType) {
    results = [
      failedResult(
        null,
        configRow.lineNumber,
        configRow.values.units || configRow.raw,
        'BULK_MISSING_FIELDS',
      ),
    ]
  } else {
    const processType = normalizeProcessType(rawProcessType)

    if (!processType) {
      results = [
        failedResult(
          null,
          configRow.lineNumber,
          configRow.values.units || configRow.raw,
          'BULK_INVALID_PROCESS_TYPE',
        ),
      ]
    } else {
      const definition = bulkProcessDefinitions[processType]

      if (definition.usesItem && !table.columns.has('units')) {
        throwApiError(400, 'BULK_INVALID_HEADER')
      }

      if (processType === 'invalidate' && !table.columns.has('reason')) {
        throwApiError(400, 'BULK_INVALID_HEADER')
      }

      const context: BulkContext = { replacementBatches: new Map() }

      try {
        results = await processConfiguredBulk(
          actor,
          context,
          processType,
          configRow,
          table.rows,
        )
      } finally {
        if (context.replacementBatches.size > 0) {
          const batchIds = [...context.replacementBatches.values()]
          await getDb().execute(
            sql`delete from code_replacement_batches where id in (${sql.join(
              batchIds.map((id) => sql`${id}::uuid`),
              sql`, `,
            )}) and not exists (select 1 from code_assignments where code_assignments.replacement_batch_id = code_replacement_batches.id)`,
          )
        }
      }
    }
  }

  const succeeded = results.filter((item) => item.status !== 'failed').length

  return {
    total: results.length,
    succeeded,
    failed: results.length - succeeded,
    results,
  }
}

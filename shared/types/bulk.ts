export const bulkProcessTypes = [
  'replace',
  'remove_replacement',
  'invalidate',
  'delete_invalidation',
  'revoke_claim',
  'unrevoke_claim',
] as const

export type BulkProcessType = (typeof bulkProcessTypes)[number]

export interface BulkOperationResultItem {
  lineNumber: number
  processType: BulkProcessType | null
  input: string
  status: 'success' | 'partial' | 'failed'
  resourceId: string | null
  outputCode: string | null
  points: number | null
  succeededCount: number | null
  skippedCount: number | null
  errorCode: string | null
}

export interface BulkOperationResult {
  total: number
  succeeded: number
  failed: number
  results: BulkOperationResultItem[]
}

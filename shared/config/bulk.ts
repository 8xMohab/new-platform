import { bulkProcessTypes, type BulkProcessType } from '../types/bulk'

export { bulkProcessTypes, type BulkProcessType }

export interface BulkProcessDefinition {
  requires: readonly string[]
  permissions: readonly ('tokens_revoke' | 'verifications_revoke')[]
  usesItem: boolean
}

export const bulkProcessDefinitions: Record<
  BulkProcessType,
  BulkProcessDefinition
> = {
  replace: {
    requires: ['segmentId', 'units'],
    permissions: ['tokens_revoke'],
    usesItem: true,
  },
  remove_replacement: {
    requires: ['segmentId', 'units'],
    permissions: ['tokens_revoke'],
    usesItem: true,
  },
  invalidate: {
    requires: ['segmentId', 'reason', 'units'],
    permissions: ['tokens_revoke'],
    usesItem: true,
  },
  delete_invalidation: {
    requires: ['segmentId', 'units'],
    permissions: ['tokens_revoke'],
    usesItem: true,
  },
  revoke_claim: {
    requires: ['segmentId', 'units'],
    permissions: ['verifications_revoke'],
    usesItem: true,
  },
  unrevoke_claim: {
    requires: ['segmentId', 'units'],
    permissions: ['verifications_revoke'],
    usesItem: true,
  },
}

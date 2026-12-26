import type { SupportedLocale } from '../config/locales'
import type { VerificationFailureReason } from './verifications'

export type InvalidationReason =
  'stolen' | 'excessive_scans' | 'suspected_counterfeit' | 'manual'

export interface AdminProductRef {
  id: string
  name: string
  brand: string
}

export interface AdminBatchRef {
  id: string
  label: string
  batchNumber: number
  status: boolean
}

export interface AdminSegmentRef {
  id: string
  quantity: number
  keyVersion: number
  algorithmVersion: number
  status: boolean
  itemId: string
}

export interface AdminVerification {
  id: string
  segmentId: string | null
  unitNumber: number | null
  success: boolean
  failureReason: VerificationFailureReason | null
  attemptedAt: string
  userAgent: string
  userIp: string
  product: AdminProductRef | null
  batch: AdminBatchRef | null
  segment: AdminSegmentRef | null
}

export interface AdminClaimCustomer {
  id: string
  phone: string
  fullName: string | null
  status: 'active' | 'suspended' | 'disabled'
  registrationStatus: 'provisional' | 'registered'
  availablePoints: number
}

export type ClaimStatus = 'active' | 'revoked'

export interface AdminClaim {
  id: string
  segmentId: string
  unitNumber: number
  pointsAwarded: number
  claimedAt: string
  status: ClaimStatus
  revokedAt: string | null
  revokedBy: {
    id: string
    email: string | null
    fullName: string | null
  } | null
  revocationReason: string | null
  customer: AdminClaimCustomer
  product: AdminProductRef | null
  batch: AdminBatchRef | null
  segment: AdminSegmentRef | null
}

export interface AdminInvalidation {
  id: string
  segmentId: string
  unitNumber: number
  reason: InvalidationReason
  notes: string | null
  createdAt: string
  createdBy: {
    id: string
    email: string | null
    fullName: string | null
  } | null
  product: AdminProductRef | null
  batch: AdminBatchRef | null
  segment: AdminSegmentRef | null
}

export interface AdminCodeAssignment {
  id: string
  codeSlot: number
  unitNumber: number
  status: 'active' | 'revoked'
  replacedAssignmentId: string | null
  replacementBatchId: string | null
  createdAt: string
  createdBy: {
    id: string
    email: string | null
    fullName: string | null
  } | null
  revokedAt: string | null
  revokedBy: {
    id: string
    email: string | null
    fullName: string | null
  } | null
}

export interface AdminSegmentDetail {
  id: string
  locale: SupportedLocale
  product: AdminProductRef | null
  batch: AdminBatchRef | null
  itemId: string
  quantity: number
  reserveQuantity: number
  codeQuantity: number
  keyVersion: number
  algorithmVersion: number
  status: boolean
  createdAt: string
  counts: {
    claims: number
    verifications: number
    invalidations: number
  }
  reserve: {
    total: number
    assigned: number
    active: number
    revoked: number
    available: number
  }
  assignments: AdminCodeAssignment[]
  replacementBatches: AdminReplacementBatch[]
}

export interface AdminReplacementBatch {
  id: string
  segmentId: string
  createdAt: string
  createdBy: {
    id: string
    email: string | null
    fullName: string | null
  } | null
  assignmentCount: number
  activeCount: number
}

export interface ReplacementCodeResult {
  segmentId: string
  unitNumber: number
  codeSlot: number
  securityCode: string
  assignmentId: string
  revokedAssignmentId: string | null
  replacementBatchId: string | null
}

export interface ReplacementDeleteResult {
  segmentId: string
  assignmentId: string
  unitNumber: number
  codeSlot: number
  reactivatedAssignmentId: string | null
  restoredSecurityCode: string
}

export interface ReplacementBatchDeleteResult {
  segmentId: string
  replacementBatchId: string
  deleted: number
}

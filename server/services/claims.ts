import { and, eq, sql } from 'drizzle-orm'
import type { AuthUser } from '#shared/types/auth'
import { getDb } from '../db'
import {
  claims,
  invalidations,
  items,
  loyaltyTransactions,
  segments,
  users,
} from '../db/schema'
import { isUniqueViolation } from '../utils/db-error'
import { createNotification } from './notifications'
import { resolveCodeSlotUnit } from './verifications'
import { consumeVerificationProofInTransaction } from './verification-proofs'

export interface CheckClaimEligibilityInput {
  segmentId: string
  unitNumber: number
  codeSlot: number
  phone: string
}

export interface ClaimProductUnitInput extends CheckClaimEligibilityInput {
  verificationTokenHash: string
}

export interface ClaimResult {
  claim: {
    id: string
    pointsAwarded: number
    claimedAt: Date
  }
  customerId: string
}

interface ExistingCustomer {
  id: string
  staff: boolean
  status: 'active' | 'suspended' | 'disabled'
}

function assertCustomerCanLogin(customer: ExistingCustomer): void {
  if (customer.staff) {
    throwApiError(409, 'CLAIMS_PHONE_UNAVAILABLE')
  }

  if (customer.status !== 'active') {
    throwApiError(403, 'AUTH_ACCOUNT_INACTIVE')
  }
}

/**
 * Checks that a code resolves to a currently claimable unit and that the phone
 * can own a customer account. This runs before issuing a claim OTP; the final
 * claim rechecks everything inside a transaction.
 */
export async function assertClaimEligible(
  input: CheckClaimEligibilityInput,
): Promise<void> {
  const db = getDb()

  const [segment] = await db
    .select({
      id: segments.id,
      quantity: segments.quantity,
      codeQuantity: segments.codeQuantity,
      keyVersion: segments.keyVersion,
      algorithmVersion: segments.algorithmVersion,
      status: segments.status,
      loyaltyProgram: items.loyaltyProgram,
    })
    .from(segments)
    .innerJoin(items, eq(segments.itemId, items.id))
    .where(eq(segments.id, input.segmentId))
    .limit(1)

  if (!segment) {
    throwApiError(404, 'CLAIMS_SEGMENT_INVALID')
  }

  if (!segment.loyaltyProgram) {
    throwApiError(409, 'CLAIMS_LOYALTY_DISABLED')
  }

  const resolution = await resolveCodeSlotUnit(db, segment, input.codeSlot)

  if (!resolution.ok) {
    if (resolution.failureReason === 'invalidated_segment') {
      throwApiError(409, 'CLAIMS_SEGMENT_INVALIDATED')
    }

    throwApiError(409, 'CLAIMS_INVALID_SECURITY_CODE')
  }

  if (resolution.unitNumber !== input.unitNumber) {
    throwApiError(409, 'CLAIMS_INVALID_SECURITY_CODE')
  }

  const [invalidation] = await db
    .select({ id: invalidations.id })
    .from(invalidations)
    .where(
      and(
        eq(invalidations.segmentId, segment.id),
        eq(invalidations.unitNumber, resolution.unitNumber),
      ),
    )
    .limit(1)

  if (invalidation) {
    throwApiError(409, 'CLAIMS_UNIT_INVALIDATED')
  }

  const [claim] = await db
    .select({ id: claims.id })
    .from(claims)
    .where(
      and(
        eq(claims.segmentId, segment.id),
        eq(claims.unitNumber, resolution.unitNumber),
        eq(claims.status, 'active'),
      ),
    )
    .limit(1)

  if (claim) {
    throwApiError(409, 'CLAIMS_ALREADY_CLAIMED')
  }

  const [customer] = await db
    .select({
      id: users.id,
      staff: users.staff,
      status: users.status,
    })
    .from(users)
    .where(eq(users.phone, input.phone))
    .limit(1)

  if (customer) {
    assertCustomerCanLogin(customer)
  }
}

/**
 * Creates the customer (if needed) and the claim, awards loyalty points, writes
 * the ledger entry, and updates the points balance in one transaction. If any
 * step fails, the transaction rolls back any newly created user or point state.
 */
export async function claimProductUnit(
  input: ClaimProductUnitInput,
): Promise<ClaimResult> {
  try {
    return await getDb().transaction(async (tx) => {
      const [segment] = await tx
        .select({
          id: segments.id,
          itemId: segments.itemId,
          quantity: segments.quantity,
          codeQuantity: segments.codeQuantity,
          keyVersion: segments.keyVersion,
          algorithmVersion: segments.algorithmVersion,
          status: segments.status,
        })
        .from(segments)
        .where(eq(segments.id, input.segmentId))
        .limit(1)
        .for('update')

      if (!segment) {
        throwApiError(404, 'CLAIMS_SEGMENT_INVALID')
      }

      const resolution = await resolveCodeSlotUnit(tx, segment, input.codeSlot)

      if (!resolution.ok) {
        if (resolution.failureReason === 'invalidated_segment') {
          throwApiError(409, 'CLAIMS_SEGMENT_INVALIDATED')
        }

        throwApiError(409, 'CLAIMS_INVALID_SECURITY_CODE')
      }

      if (resolution.unitNumber !== input.unitNumber) {
        throwApiError(409, 'CLAIMS_INVALID_SECURITY_CODE')
      }

      const proofConsumed = await consumeVerificationProofInTransaction(
        tx,
        input.verificationTokenHash,
        {
          segmentId: input.segmentId,
          unitNumber: input.unitNumber,
          codeSlot: input.codeSlot,
        },
      )

      if (!proofConsumed) {
        throwApiError(400, 'CLAIMS_VERIFICATION_REQUIRED')
      }

      const unitNumber = resolution.unitNumber

      const [invalidation] = await tx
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
        throwApiError(409, 'CLAIMS_UNIT_INVALIDATED')
      }

      const [existingClaim] = await tx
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

      if (existingClaim) {
        throwApiError(409, 'CLAIMS_ALREADY_CLAIMED')
      }

      const [item] = await tx
        .select({
          loyaltyProgram: items.loyaltyProgram,
          loyaltyPointsPerToken: items.loyaltyPointsPerToken,
        })
        .from(items)
        .where(eq(items.id, segment.itemId))
        .limit(1)

      if (!item) {
        throwApiError(404, 'CLAIMS_SEGMENT_INVALID')
      }

      if (!item.loyaltyProgram) {
        throwApiError(409, 'CLAIMS_LOYALTY_DISABLED')
      }

      const [existingCustomer] = await tx
        .select({
          id: users.id,
          staff: users.staff,
          status: users.status,
        })
        .from(users)
        .where(eq(users.phone, input.phone))
        .limit(1)
        .for('update')

      let customerId: string

      if (existingCustomer) {
        assertCustomerCanLogin(existingCustomer)
        customerId = existingCustomer.id
      } else {
        const [createdCustomer] = await tx
          .insert(users)
          .values({
            phone: input.phone,
            staff: false,
          })
          .onConflictDoNothing({ target: users.phone })
          .returning({
            id: users.id,
            staff: users.staff,
            status: users.status,
          })

        if (createdCustomer) {
          assertCustomerCanLogin(createdCustomer)
          customerId = createdCustomer.id
        } else {
          const [conflictingCustomer] = await tx
            .select({
              id: users.id,
              staff: users.staff,
              status: users.status,
            })
            .from(users)
            .where(eq(users.phone, input.phone))
            .limit(1)
            .for('update')

          if (!conflictingCustomer) {
            throw new Error(
              'Phone conflict occurred but no matching customer exists.',
            )
          }

          assertCustomerCanLogin(conflictingCustomer)
          customerId = conflictingCustomer.id
        }
      }

      const pointsAwarded = item.loyaltyProgram ? item.loyaltyPointsPerToken : 0

      const [claim] = await tx
        .insert(claims)
        .values({
          segmentId: segment.id,
          unitNumber,
          customerId,
          pointsAwarded,
        })
        .returning({
          id: claims.id,
          pointsAwarded: claims.pointsAwarded,
          claimedAt: claims.claimedAt,
        })

      if (!claim) {
        throw new Error('Inserting the claim returned no row.')
      }

      await createNotification(tx, {
        userId: customerId,
        type: 'claim.created',
        data: { claimId: claim.id, points: pointsAwarded },
      })

      if (pointsAwarded > 0) {
        await tx.insert(loyaltyTransactions).values({
          userId: customerId,
          direction: 'credit',
          type: 'product_verification_earning',
          points: pointsAwarded,
          claimId: claim.id,
          createdBy: customerId,
        })

        await tx
          .update(users)
          .set({
            availablePoints: sql`${users.availablePoints} + ${pointsAwarded}`,
          })
          .where(eq(users.id, customerId))
      }

      return {
        claim,
        customerId,
      }
    })
  } catch (error) {
    if (isUniqueViolation(error, 'claims_segment_unit_active_unique')) {
      throwApiError(409, 'CLAIMS_ALREADY_CLAIMED')
    }

    throw error
  }
}

export interface RevokeClaimResult {
  claimId: string
  customerId: string
  pointsReversed: number
  revokedAt: Date
}

/**
 * Revokes an active claim without deleting it. A contra debit ledger entry
 * reverses the awarded points, and the customer receives an in-app notice.
 * Revocation is rejected when the customer no longer has enough points.
 */
export async function revokeClaim(
  actor: AuthUser,
  claimId: string,
  reason: string | null,
): Promise<RevokeClaimResult> {
  return getDb().transaction(async (tx) => {
    const [claim] = await tx
      .select()
      .from(claims)
      .where(eq(claims.id, claimId))
      .limit(1)
      .for('update')

    if (!claim) {
      throwApiError(404, 'CLAIMS_NOT_FOUND')
    }

    if (claim.status === 'revoked') {
      throwApiError(409, 'CLAIMS_ALREADY_REVOKED')
    }

    const [customer] = await tx
      .select({
        id: users.id,
        availablePoints: users.availablePoints,
      })
      .from(users)
      .where(eq(users.id, claim.customerId))
      .limit(1)
      .for('update')

    if (!customer) {
      throwApiError(404, 'USERS_NOT_FOUND')
    }

    if (
      claim.pointsAwarded > 0 &&
      customer.availablePoints < claim.pointsAwarded
    ) {
      throwApiError(409, 'CLAIMS_INSUFFICIENT_POINTS')
    }

    const revokedAt = new Date()

    await tx
      .update(claims)
      .set({
        status: 'revoked',
        revokedAt,
        revokedBy: actor.id,
        revocationReason: reason,
      })
      .where(eq(claims.id, claim.id))

    if (claim.pointsAwarded > 0) {
      await tx
        .update(users)
        .set({
          availablePoints: sql`${users.availablePoints} - ${claim.pointsAwarded}`,
        })
        .where(eq(users.id, claim.customerId))

      await tx.insert(loyaltyTransactions).values({
        createdBy: actor.id,
        userId: claim.customerId,
        direction: 'debit',
        type: 'claim_revocation',
        points: claim.pointsAwarded,
        claimId: claim.id,
        description: reason,
      })
    }

    await createNotification(tx, {
      userId: claim.customerId,
      type: 'claim.revoked',
      data: { claimId: claim.id, points: claim.pointsAwarded },
    })

    return {
      claimId: claim.id,
      customerId: claim.customerId,
      pointsReversed: claim.pointsAwarded,
      revokedAt,
    }
  })
}

export interface UnrevokeClaimResult {
  claimId: string
  customerId: string
  pointsRestored: number
}

/**
 * Unrevokes a revoked claim without creating a new claim row. The awarded
 * points are restored with an opposite-direction credit ledger entry, and the
 * customer receives an in-app notice.
 */
export async function unrevokeClaim(
  actor: AuthUser,
  claimId: string,
): Promise<UnrevokeClaimResult> {
  try {
    return await getDb().transaction(async (tx) => {
      const [claimRef] = await tx
        .select({ id: claims.id, segmentId: claims.segmentId })
        .from(claims)
        .where(eq(claims.id, claimId))
        .limit(1)

      if (!claimRef) {
        throwApiError(404, 'CLAIMS_NOT_FOUND')
      }

      const [segment] = await tx
        .select({ id: segments.id })
        .from(segments)
        .where(eq(segments.id, claimRef.segmentId))
        .limit(1)
        .for('update')

      if (!segment) {
        throwApiError(404, 'CLAIMS_SEGMENT_INVALID')
      }

      const [claim] = await tx
        .select()
        .from(claims)
        .where(eq(claims.id, claimId))
        .limit(1)
        .for('update')

      if (!claim) {
        throwApiError(404, 'CLAIMS_NOT_FOUND')
      }

      if (claim.status !== 'revoked') {
        throwApiError(409, 'CLAIMS_NOT_REVOKED')
      }

      const [activeConflict] = await tx
        .select({ id: claims.id })
        .from(claims)
        .where(
          and(
            eq(claims.segmentId, claim.segmentId),
            eq(claims.unitNumber, claim.unitNumber),
            eq(claims.status, 'active'),
          ),
        )
        .limit(1)
        .for('update')

      if (activeConflict) {
        throwApiError(409, 'CLAIMS_ALREADY_CLAIMED')
      }

      const [customer] = await tx
        .select({
          id: users.id,
          availablePoints: users.availablePoints,
        })
        .from(users)
        .where(eq(users.id, claim.customerId))
        .limit(1)
        .for('update')

      if (!customer) {
        throwApiError(404, 'USERS_NOT_FOUND')
      }

      await tx
        .update(claims)
        .set({
          status: 'active',
          revokedAt: null,
          revokedBy: null,
          revocationReason: null,
        })
        .where(eq(claims.id, claim.id))

      if (claim.pointsAwarded > 0) {
        await tx
          .update(users)
          .set({
            availablePoints: sql`${users.availablePoints} + ${claim.pointsAwarded}`,
          })
          .where(eq(users.id, claim.customerId))

        await tx.insert(loyaltyTransactions).values({
          createdBy: actor.id,
          userId: claim.customerId,
          direction: 'credit',
          type: 'claim_unrevocation',
          points: claim.pointsAwarded,
          claimId: claim.id,
        })
      }

      await createNotification(tx, {
        userId: claim.customerId,
        type: 'claim.unrevoked',
        data: { claimId: claim.id, points: claim.pointsAwarded },
      })

      return {
        claimId: claim.id,
        customerId: claim.customerId,
        pointsRestored: claim.pointsAwarded,
      }
    })
  } catch (error) {
    if (isUniqueViolation(error, 'claims_segment_unit_active_unique')) {
      throwApiError(409, 'CLAIMS_ALREADY_CLAIMED')
    }

    throw error
  }
}

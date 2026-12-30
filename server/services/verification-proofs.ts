import { createHash, randomBytes } from 'node:crypto'
import { and, eq, gt, isNull, lt } from 'drizzle-orm'
import { verificationConfig } from '#shared/config/verification'
import { getDb, type Database } from '../db'
import { verificationProofs } from '../db/schema'

export interface VerificationProof {
  tokenHash: string
  segmentId: string
  unitNumber: number
  codeSlot: number
  expiresAt: Date
}

export interface IssueVerificationProofInput {
  segmentId: string
  unitNumber: number
  codeSlot: number
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export function hashVerificationToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex')
}

/** Issues an unguessable, short-lived proof after a genuine verification. */
export async function issueVerificationProof(
  input: IssueVerificationProofInput,
): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  const now = new Date()
  const expiresAt = new Date(
    now.getTime() + verificationConfig.verificationProofTtlSeconds * 1000,
  )
  const db = getDb()

  await db
    .delete(verificationProofs)
    .where(lt(verificationProofs.expiresAt, now))

  await db.insert(verificationProofs).values({
    tokenHash: hashVerificationToken(token),
    segmentId: input.segmentId,
    unitNumber: input.unitNumber,
    codeSlot: input.codeSlot,
    createdAt: now,
    expiresAt,
  })

  return token
}

/** Resolves an unconsumed, unexpired proof token from PostgreSQL. */
export async function resolveVerificationProof(
  token: string,
): Promise<VerificationProof | null> {
  if (!TOKEN_PATTERN.test(token)) {
    return null
  }

  const [proof] = await getDb()
    .select({
      tokenHash: verificationProofs.tokenHash,
      segmentId: verificationProofs.segmentId,
      unitNumber: verificationProofs.unitNumber,
      codeSlot: verificationProofs.codeSlot,
      expiresAt: verificationProofs.expiresAt,
    })
    .from(verificationProofs)
    .where(
      and(
        eq(verificationProofs.tokenHash, hashVerificationToken(token)),
        isNull(verificationProofs.consumedAt),
        gt(verificationProofs.expiresAt, new Date()),
      ),
    )
    .limit(1)

  return proof ?? null
}

interface ClaimProofLock {
  segmentId: string
  unitNumber: number
  codeSlot: number
}

/**
 * Locks and consumes a proof inside the claim transaction. The caller's
 * transaction rollback restores the proof if the claim fails.
 */
export async function consumeVerificationProofInTransaction(
  tx: Pick<Database, 'select' | 'update'>,
  tokenHash: string,
  expected: ClaimProofLock,
): Promise<boolean> {
  const now = new Date()
  const [proof] = await tx
    .select({
      tokenHash: verificationProofs.tokenHash,
      segmentId: verificationProofs.segmentId,
      unitNumber: verificationProofs.unitNumber,
      codeSlot: verificationProofs.codeSlot,
    })
    .from(verificationProofs)
    .where(
      and(
        eq(verificationProofs.tokenHash, tokenHash),
        isNull(verificationProofs.consumedAt),
        gt(verificationProofs.expiresAt, now),
      ),
    )
    .limit(1)
    .for('update')

  if (
    !proof ||
    proof.segmentId !== expected.segmentId ||
    proof.unitNumber !== expected.unitNumber ||
    proof.codeSlot !== expected.codeSlot
  ) {
    return false
  }

  const consumed = await tx
    .update(verificationProofs)
    .set({ consumedAt: now })
    .where(
      and(
        eq(verificationProofs.tokenHash, tokenHash),
        isNull(verificationProofs.consumedAt),
      ),
    )
    .returning({ tokenHash: verificationProofs.tokenHash })

  return consumed.length === 1
}

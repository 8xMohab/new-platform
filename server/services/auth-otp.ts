import { randomInt, timingSafeEqual } from 'node:crypto'
import type { SupportedLocale } from '#shared/config/locales'
import type { LoginChannel } from '#shared/types/auth'
import { getServerEnv } from '../utils/env'
import { sendOtpEmail } from './email'

const OTP_TTL_SECONDS = 10 * 60
const OTP_MAX_ATTEMPTS = 5
const OTP_RESEND_SECONDS = 60

export interface ClaimOtpContext {
  segmentId: string
  securityCode: string
}

type OtpPurpose = 'login' | 'claim'

interface BaseOtpChallenge {
  code: string
  channel: LoginChannel
  identifier: string
  expiresAt: number
  attempts: number
}

interface LoginOtpChallenge extends BaseOtpChallenge {
  purpose: 'login'
  userId: string
}

interface ClaimOtpChallenge extends BaseOtpChallenge {
  purpose: 'claim'
  claim: ClaimOtpContext
}

type OtpChallenge = LoginOtpChallenge | ClaimOtpChallenge

interface OtpResult {
  expiresInSeconds: number
  resendAfterSeconds: number
}

type ChallengeFailure =
  | { status: 'invalid' }
  | { status: 'expired' }
  | { status: 'attempts_exceeded' }

type ChallengeVerification =
  { status: 'ok'; challenge: OtpChallenge } | ChallengeFailure

type OtpVerification = { status: 'ok'; userId: string } | ChallengeFailure

type ClaimOtpVerification =
  { status: 'ok'; claim: ClaimOtpContext } | ChallengeFailure

// Nitro re-evaluates server modules during development reloads. Keeping the
// challenges on globalThis preserves active codes across those reloads.
const otpGlobal = globalThis as typeof globalThis & {
  __newPlatformOtpChallenges?: Map<string, OtpChallenge>
}

function challenges(): Map<string, OtpChallenge> {
  if (!otpGlobal.__newPlatformOtpChallenges) {
    otpGlobal.__newPlatformOtpChallenges = new Map()
  }

  return otpGlobal.__newPlatformOtpChallenges
}

function challengeKey(
  purpose: OtpPurpose,
  channel: LoginChannel,
  identifier: string,
): string {
  return `${purpose}:${channel}:${identifier}`
}

function otpEmailRecipient(channel: LoginChannel, identifier: string): string {
  if (channel === 'email') {
    return identifier
  }

  // Phone OTPs (customer logins and claims) have no email address, so they go
  // to the root account's inbox.
  const rootEmail = getServerEnv().ROOT_USER_EMAIL

  if (!rootEmail) {
    throw new Error('ROOT_USER_EMAIL is required to deliver phone OTP emails.')
  }

  return rootEmail
}

function removeExpiredChallenges(now: number): void {
  for (const [key, challenge] of challenges()) {
    if (challenge.expiresAt <= now) {
      challenges().delete(key)
    }
  }
}

async function issueChallenge(
  purpose: OtpPurpose,
  channel: LoginChannel,
  identifier: string,
  locale: SupportedLocale,
  metadata:
    | { purpose: 'login'; userId: string }
    | { purpose: 'claim'; claim: ClaimOtpContext },
): Promise<OtpResult> {
  const now = Date.now()
  removeExpiredChallenges(now)

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const base = {
    code,
    channel,
    identifier,
    expiresAt: now + OTP_TTL_SECONDS * 1000,
    attempts: 0,
  }
  const challenge: OtpChallenge =
    metadata.purpose === 'login'
      ? { ...base, purpose: 'login', userId: metadata.userId }
      : { ...base, purpose: 'claim', claim: metadata.claim }

  if (import.meta.dev) {
    // Development logs the code instead of sending email.
    console.info(
      `[auth] OTP for ${channel} ${identifier}: ${code} (valid for ${OTP_TTL_SECONDS / 60} minutes)`,
    )
  } else {
    await sendOtpEmail({
      code,
      expiresInSeconds: OTP_TTL_SECONDS,
      locale,
      recipient: otpEmailRecipient(channel, identifier),
    })
  }

  challenges().set(challengeKey(purpose, channel, identifier), challenge)

  return {
    expiresInSeconds: OTP_TTL_SECONDS,
    resendAfterSeconds: OTP_RESEND_SECONDS,
  }
}

function verifyChallenge(
  purpose: OtpPurpose,
  channel: LoginChannel,
  identifier: string,
  code: string,
): ChallengeVerification {
  const key = challengeKey(purpose, channel, identifier)
  const challenge = challenges().get(key)

  if (!challenge) {
    return { status: 'expired' }
  }

  if (challenge.expiresAt <= Date.now()) {
    challenges().delete(key)
    return { status: 'expired' }
  }

  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    challenges().delete(key)
    return { status: 'attempts_exceeded' }
  }

  const expected = Buffer.from(challenge.code)
  const received = Buffer.from(code)
  const matches =
    expected.length === received.length && timingSafeEqual(expected, received)

  if (!matches) {
    challenge.attempts += 1

    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      challenges().delete(key)
      return { status: 'attempts_exceeded' }
    }

    return { status: 'invalid' }
  }

  challenges().delete(key)

  return { status: 'ok', challenge }
}

export function issueOtp(
  channel: LoginChannel,
  identifier: string,
  userId: string,
  locale: SupportedLocale,
): Promise<OtpResult> {
  return issueChallenge('login', channel, identifier, locale, {
    purpose: 'login',
    userId,
  })
}

export function verifyOtp(
  channel: LoginChannel,
  identifier: string,
  code: string,
): OtpVerification {
  const result = verifyChallenge('login', channel, identifier, code)

  if (result.status !== 'ok') {
    return result
  }

  if (result.challenge.purpose !== 'login') {
    return { status: 'expired' }
  }

  return { status: 'ok', userId: result.challenge.userId }
}

export function issueClaimOtp(
  phone: string,
  claim: ClaimOtpContext,
  locale: SupportedLocale,
): Promise<OtpResult> {
  return issueChallenge('claim', 'phone', phone, locale, {
    purpose: 'claim',
    claim,
  })
}

export function verifyClaimOtp(
  phone: string,
  code: string,
): ClaimOtpVerification {
  const result = verifyChallenge('claim', 'phone', phone, code)

  if (result.status !== 'ok') {
    return result
  }

  if (result.challenge.purpose !== 'claim') {
    return { status: 'expired' }
  }

  return { status: 'ok', claim: result.challenge.claim }
}

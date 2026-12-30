import { randomInt, timingSafeEqual } from 'node:crypto'
import { rateLimitConfig } from '#shared/config/rate-limits'
import type { SupportedLocale } from '#shared/config/locales'
import type { LoginChannel } from '#shared/types/auth'
import { getServerEnv } from '../utils/env'
import { isRateLimitingEnabled } from '../utils/rate-limit'
import { sendOtpEmail } from './email'

const OTP_TTL_SECONDS = 10 * 60
const OTP_MAX_ATTEMPTS = 5
const OTP_RESEND_SECONDS = rateLimitConfig.otpResendCooldownSeconds

export interface ClaimOtpContext {
  segmentId: string
  unitNumber: number
  codeSlot: number
  verificationTokenHash: string
}

type OtpPurpose = 'login' | 'claim' | 'profile'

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

interface ProfileOtpChallenge extends BaseOtpChallenge {
  purpose: 'profile'
  userId: string
}

type OtpChallenge = LoginOtpChallenge | ClaimOtpChallenge | ProfileOtpChallenge

export type OtpIssueResult =
  | { status: 'ok'; expiresInSeconds: number; resendAfterSeconds: number }
  | { status: 'cooldown'; retryAfterSeconds: number }

type ChallengeFailure =
  | { status: 'invalid' }
  | { status: 'expired' }
  | { status: 'attempts_exceeded' }

type ChallengeVerification =
  { status: 'ok'; challenge: OtpChallenge } | ChallengeFailure

type OtpVerification = { status: 'ok'; userId: string } | ChallengeFailure

type ClaimOtpVerification =
  { status: 'ok'; claim: ClaimOtpContext } | ChallengeFailure

type ProfileOtpVerification = { status: 'ok' } | ChallengeFailure

// Nitro re-evaluates server modules during development reloads. Keeping the
// challenges on globalThis preserves active codes across those reloads.
const otpGlobal = globalThis as typeof globalThis & {
  __newPlatformOtpChallenges?: Map<string, OtpChallenge>
  __newPlatformOtpCooldowns?: Map<string, number>
}

function challenges(): Map<string, OtpChallenge> {
  if (!otpGlobal.__newPlatformOtpChallenges) {
    otpGlobal.__newPlatformOtpChallenges = new Map()
  }

  return otpGlobal.__newPlatformOtpChallenges
}

function cooldowns(): Map<string, number> {
  if (!otpGlobal.__newPlatformOtpCooldowns) {
    otpGlobal.__newPlatformOtpCooldowns = new Map()
  }

  return otpGlobal.__newPlatformOtpCooldowns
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

  for (const [key, cooldownUntil] of cooldowns()) {
    if (cooldownUntil <= now) {
      cooldowns().delete(key)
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
    | { purpose: 'claim'; claim: ClaimOtpContext }
    | { purpose: 'profile'; userId: string },
): Promise<OtpIssueResult> {
  const now = Date.now()
  const rateLimitingEnabled = isRateLimitingEnabled()
  const key = challengeKey(purpose, channel, identifier)
  const cooldownUntil = rateLimitingEnabled ? cooldowns().get(key) : undefined

  if (rateLimitingEnabled && cooldownUntil && cooldownUntil > now) {
    return {
      status: 'cooldown',
      retryAfterSeconds: Math.max(1, Math.ceil((cooldownUntil - now) / 1000)),
    }
  }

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
      : metadata.purpose === 'claim'
        ? { ...base, purpose: 'claim', claim: metadata.claim }
        : { ...base, purpose: 'profile', userId: metadata.userId }

  if (rateLimitingEnabled) {
    // Reserve the cooldown before awaiting delivery so concurrent requests
    // cannot both issue a challenge.
    cooldowns().set(key, now + OTP_RESEND_SECONDS * 1000)
  }

  try {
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
  } catch (error) {
    if (rateLimitingEnabled) {
      cooldowns().delete(key)
    }

    throw error
  }

  challenges().set(key, challenge)

  if (!rateLimitingEnabled) {
    cooldowns().delete(key)
  }

  return {
    status: 'ok',
    expiresInSeconds: OTP_TTL_SECONDS,
    resendAfterSeconds: rateLimitingEnabled ? OTP_RESEND_SECONDS : 0,
  }
}

function verifyChallenge(
  purpose: OtpPurpose,
  channel: LoginChannel,
  identifier: string,
  code: string,
  expectedUserId?: string,
): ChallengeVerification {
  const key = challengeKey(purpose, channel, identifier)
  const challenge = challenges().get(key)

  if (!challenge) {
    return { status: 'expired' }
  }

  if (challenge.expiresAt <= Date.now()) {
    challenges().delete(key)
    cooldowns().delete(key)
    return { status: 'expired' }
  }

  if (
    purpose === 'profile' &&
    expectedUserId &&
    (challenge.purpose !== 'profile' || challenge.userId !== expectedUserId)
  ) {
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
  cooldowns().delete(key)

  return { status: 'ok', challenge }
}

/** Invalidates every outstanding login challenge for an account. */
export function invalidateLoginOtpsForUser(userId: string): void {
  for (const [key, challenge] of challenges()) {
    if (challenge.purpose === 'login' && challenge.userId === userId) {
      challenges().delete(key)
      cooldowns().delete(key)
    }
  }
}

export function issueOtp(
  channel: LoginChannel,
  identifier: string,
  userId: string,
  locale: SupportedLocale,
): Promise<OtpIssueResult> {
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
): Promise<OtpIssueResult> {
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

export function issueProfileIdentifierOtp(
  channel: LoginChannel,
  identifier: string,
  userId: string,
  locale: SupportedLocale,
): Promise<OtpIssueResult> {
  return issueChallenge('profile', channel, identifier, locale, {
    purpose: 'profile',
    userId,
  })
}

export function verifyProfileIdentifierOtp(
  channel: LoginChannel,
  identifier: string,
  code: string,
  userId: string,
): ProfileOtpVerification {
  const result = verifyChallenge('profile', channel, identifier, code, userId)

  if (result.status !== 'ok') {
    return result
  }

  if (result.challenge.purpose !== 'profile') {
    return { status: 'expired' }
  }

  return { status: 'ok' }
}

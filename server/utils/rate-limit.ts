import { isIP } from 'node:net'
import {
  getRequestHeader,
  getRequestIP,
  setResponseHeader,
  type H3Event,
} from 'h3'
import { getServerEnv } from './env'
import { throwApiError } from './api-error'

export interface PublicRateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  retryAfterSeconds: number
  resetAt: number
}

interface RateLimitRuleLike {
  readonly limit: number
  readonly windowSeconds: number
}

// Nitro re-evaluates server modules during development reloads, so keep the
// in-memory buckets on globalThis like the OTP challenge store.
const rateLimitGlobal = globalThis as typeof globalThis & {
  __newPlatformRateLimitBuckets?: Map<string, number[]>
}

const MAX_BUCKETS_BEFORE_PRUNE = 4096
const STALE_BUCKET_MS = 24 * 60 * 60 * 1000

function buckets(): Map<string, number[]> {
  if (!rateLimitGlobal.__newPlatformRateLimitBuckets) {
    rateLimitGlobal.__newPlatformRateLimitBuckets = new Map()
  }

  return rateLimitGlobal.__newPlatformRateLimitBuckets
}

function pruneStaleBuckets(now: number): void {
  if (buckets().size <= MAX_BUCKETS_BEFORE_PRUNE) {
    return
  }

  for (const [key, hits] of buckets()) {
    const lastHit = hits.at(-1)

    if (!lastHit || lastHit <= now - STALE_BUCKET_MS) {
      buckets().delete(key)
    }
  }

  // Fresh entries must also have a hard bound. Map order is LRU order because
  // writes delete/reinsert their key, so evict the least recently used first.
  while (buckets().size > MAX_BUCKETS_BEFORE_PRUNE) {
    const oldest = buckets().keys().next().value

    if (oldest === undefined) {
      break
    }

    buckets().delete(oldest)
  }
}

function storeBucket(key: string, hits: number[], now: number): void {
  buckets().delete(key)
  buckets().set(key, hits)
  pruneStaleBuckets(now)
}

function activeHits(key: string, windowMs: number, now: number): number[] {
  const hits = buckets().get(key) ?? []
  const cutoff = now - windowMs
  const active = hits.filter((timestamp) => timestamp > cutoff)

  if (active.length) {
    storeBucket(key, active, now)
  } else if (hits.length) {
    buckets().delete(key)
  }

  return active
}

function isTrustedProxyAddress(address: string): boolean {
  const normalized = address.startsWith('::ffff:') ? address.slice(7) : address

  if (normalized === '::1' || normalized === '127.0.0.1') {
    return true
  }

  if (isIP(normalized) === 4) {
    const [first, second] = normalized.split('.').map(Number)

    return (
      first === 10 ||
      first === 127 ||
      (first === 172 && second !== undefined && second >= 16 && second <= 31) ||
      (first === 192 && second === 168)
    )
  }

  if (isIP(normalized) === 6) {
    const lower = normalized.toLowerCase()

    return (
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      /^fe[89ab]/.test(lower)
    )
  }

  return false
}

export function getClientIp(event: H3Event): string {
  const peer = getRequestIP(event)?.trim()

  if (peer && isTrustedProxyAddress(peer)) {
    const forwarded = getRequestHeader(event, 'x-forwarded-for')
    const client = forwarded
      ?.split(',')
      .map((value) => value.trim())
      .filter((value) => isIP(value) !== 0)
      .at(-1)

    if (client) {
      return client
    }
  }

  return peer || 'unknown'
}

/** Public rate limits and the OTP resend cooldown are disabled in development. */
export function isRateLimitingEnabled(): boolean {
  return getServerEnv().NODE_ENV !== 'development'
}

function resolveSubject(event: H3Event, subject?: string): string {
  return subject ?? getClientIp(event)
}

function evaluateRateLimit(
  event: H3Event,
  scope: string,
  rule: RateLimitRuleLike,
  subject: string | undefined,
  consume: boolean,
): PublicRateLimitResult {
  const now = Date.now()
  pruneStaleBuckets(now)

  const key = `${scope}:${resolveSubject(event, subject)}`
  const windowMs = rule.windowSeconds * 1000
  const hits = activeHits(key, windowMs, now)
  const allowed = hits.length < rule.limit

  let recorded = hits

  if (allowed && consume) {
    recorded = [...hits, now]
    storeBucket(key, recorded, now)
  }

  const oldest = recorded[0]
  const resetAt = oldest ? oldest + windowMs : now + windowMs

  return {
    allowed,
    limit: rule.limit,
    remaining: Math.max(0, rule.limit - recorded.length),
    retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
    resetAt,
  }
}

function applyRateLimitHeaders(
  event: H3Event,
  rule: RateLimitRuleLike,
  result: PublicRateLimitResult,
): void {
  setResponseHeader(event, 'X-RateLimit-Limit', String(rule.limit))
  setResponseHeader(event, 'X-RateLimit-Remaining', String(result.remaining))
  setResponseHeader(
    event,
    'X-RateLimit-Reset',
    String(Math.ceil(result.resetAt / 1000)),
  )
}

function rejectRateLimited(
  event: H3Event,
  rule: RateLimitRuleLike,
  result: PublicRateLimitResult,
): never {
  setResponseHeader(event, 'Retry-After', result.retryAfterSeconds)
  applyRateLimitHeaders(event, rule, result)
  throwApiError(429, 'RATE_LIMITED', {
    retryAfterSeconds: result.retryAfterSeconds,
  })
}

/**
 * Consumes one request from a sliding-window bucket and throws 429 when the
 * limit has been reached.
 */
export function assertRateLimit(
  event: H3Event,
  scope: string,
  rule: RateLimitRuleLike,
  subject?: string,
): PublicRateLimitResult {
  if (!isRateLimitingEnabled()) {
    return {
      allowed: true,
      limit: rule.limit,
      remaining: rule.limit,
      retryAfterSeconds: 0,
      resetAt: Date.now(),
    }
  }

  const result = evaluateRateLimit(event, scope, rule, subject, true)

  if (!result.allowed) {
    rejectRateLimited(event, rule, result)
  }

  applyRateLimitHeaders(event, rule, result)
  return result
}

/**
 * Checks a bucket without consuming a request. Used before recording a
 * separate failure bucket (for example failed verification attempts).
 */
export function assertNotRateLimited(
  event: H3Event,
  scope: string,
  rule: RateLimitRuleLike,
  subject?: string,
): void {
  if (!isRateLimitingEnabled()) {
    return
  }

  const result = evaluateRateLimit(event, scope, rule, subject, false)

  if (!result.allowed) {
    rejectRateLimited(event, rule, result)
  }
}

/** Records a failure hit in a bucket without consuming a request upfront. */
export function recordRateLimitHit(
  scope: string,
  rule: RateLimitRuleLike,
  subject: string,
): void {
  if (!isRateLimitingEnabled()) {
    return
  }

  const now = Date.now()
  const key = `${scope}:${subject}`
  const windowMs = rule.windowSeconds * 1000
  const hits = activeHits(key, windowMs, now)
  hits.push(now)

  if (hits.length > rule.limit) {
    hits.splice(0, hits.length - rule.limit)
  }

  storeBucket(key, hits, now)
}

/** Clears a bucket after a successful action (for example a valid code). */
export function clearRateLimit(scope: string, subject: string): void {
  buckets().delete(`${scope}:${subject}`)
}

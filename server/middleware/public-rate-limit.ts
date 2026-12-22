import { rateLimitConfig } from '#shared/config/rate-limits'
import { assertRateLimit } from '../utils/rate-limit'

interface ResolvedPublicRateLimit {
  scope: string
  rule: { readonly limit: number; readonly windowSeconds: number }
}

function isPublicApiPath(path: string): boolean {
  if (!path.startsWith('/api/')) {
    return false
  }

  if (path === '/api/admin' || path.startsWith('/api/admin/')) {
    return false
  }

  if (path === '/api/notifications' || path.startsWith('/api/notifications/')) {
    return false
  }

  if (path === '/api/profile' || path.startsWith('/api/profile/')) {
    return false
  }

  return true
}

export function resolvePublicRateLimit(
  method: string,
  path: string,
): ResolvedPublicRateLimit {
  if (method === 'POST' && path === '/api/auth/request-otp') {
    return {
      scope: 'public:auth-request-otp-ip',
      rule: rateLimitConfig.authRequestOtpIp,
    }
  }

  if (method === 'POST' && path === '/api/auth/verify-otp') {
    return {
      scope: 'public:auth-verify-otp-ip',
      rule: rateLimitConfig.authVerifyOtpIp,
    }
  }

  if (method === 'POST' && path === '/api/claims/request-otp') {
    return {
      scope: 'public:claims-request-otp-ip',
      rule: rateLimitConfig.claimRequestOtpIp,
    }
  }

  if (method === 'POST' && path === '/api/claims/verify-otp') {
    return {
      scope: 'public:claims-verify-otp-ip',
      rule: rateLimitConfig.claimVerifyOtpIp,
    }
  }

  if (method === 'GET' && path === '/api/auth/me') {
    return {
      scope: 'public:auth-me-ip',
      rule: rateLimitConfig.sessionIp,
    }
  }

  if (/^\/api\/verify\/[^/]+\/?$/.test(path)) {
    if (method === 'POST') {
      return {
        scope: 'public:verify-attempt-ip',
        rule: rateLimitConfig.verifyAttemptIp,
      }
    }

    return {
      scope: 'public:verify-info-ip',
      rule: rateLimitConfig.verifyInfoIp,
    }
  }

  // Any other public API endpoint (products, reviews, categories, and future
  // public routes) gets a per-endpoint sliding window keyed by client IP.
  return {
    scope: `public:read:${method}:${path}`,
    rule: rateLimitConfig.publicReadIp,
  }
}

export default defineEventHandler((event) => {
  const method = (event.method ?? 'GET').toUpperCase()
  const rawPath = (event.path ?? '/').split('?')[0] ?? '/'
  const path = rawPath.replace(/\/+$/, '') || '/'

  if (!isPublicApiPath(path)) {
    return
  }

  const resolved = resolvePublicRateLimit(method, path)
  assertRateLimit(event, resolved.scope, resolved.rule)
})

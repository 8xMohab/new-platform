export interface RateLimitRule {
  limit: number
  windowSeconds: number
}

/**
 * Public API rate limits. Requests are counted per client IP (using the
 * forwarded client address) unless a handler adds a narrower subject key.
 */
export const rateLimitConfig = {
  /** OTP resend cooldown for the same purpose, channel, and identifier. */
  otpResendCooldownSeconds: 120,

  // General public read endpoints (products, reviews, categories, verify info).
  publicReadIp: { limit: 60, windowSeconds: 60 },

  // Session lookup used by page navigation/auth refresh.
  sessionIp: { limit: 300, windowSeconds: 60 },

  // Authentication OTP requests and verification.
  authRequestOtpIp: { limit: 10, windowSeconds: 900 },
  authVerifyOtpIp: { limit: 30, windowSeconds: 900 },
  authVerifyOtpIdentifier: { limit: 10, windowSeconds: 900 },

  // Claim OTP requests and verification.
  claimRequestOtpIp: { limit: 10, windowSeconds: 900 },
  claimVerifyOtpIp: { limit: 30, windowSeconds: 900 },
  claimVerifyOtpPhone: { limit: 10, windowSeconds: 900 },

  // Profile identifier-change OTP requests and verification.
  profileRequestOtpIp: { limit: 10, windowSeconds: 900 },
  profileVerifyOtpIp: { limit: 30, windowSeconds: 900 },
  profileVerifyOtpIdentifier: { limit: 10, windowSeconds: 900 },

  // Product verification requests and failed-code lockout.
  verifyInfoIp: { limit: 60, windowSeconds: 60 },
  verifyAttemptIp: { limit: 60, windowSeconds: 60 },
  verifyFailedSegment: { limit: 10, windowSeconds: 600 },
  verifyFailedIp: { limit: 30, windowSeconds: 600 },
} as const

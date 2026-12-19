import type { ParsedLoginIdentifier, LoginChannel } from '../types/auth'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const saudiMobilePattern = /^\+9665\d{8}$/

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

/**
 * Normalizes common Saudi mobile formats to E.164 (`+9665XXXXXXXX`).
 * Returns null for anything that is not a Saudi mobile number.
 */
export function normalizeSaudiPhone(value: string): string | null {
  const compact = value.replace(/[\s()-]/g, '')

  if (saudiMobilePattern.test(compact)) {
    return compact
  }

  if (/^009665\d{8}$/.test(compact)) {
    return `+${compact.slice(2)}`
  }

  if (/^05\d{8}$/.test(compact)) {
    return `+966${compact.slice(1)}`
  }

  if (/^5\d{8}$/.test(compact)) {
    return `+966${compact}`
  }

  return null
}

export function isValidEmail(value: string): boolean {
  return emailPattern.test(value)
}

export function parseLoginIdentifier(
  value: string,
): ParsedLoginIdentifier | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  if (trimmed.includes('@')) {
    const email = normalizeEmail(trimmed)

    return emailPattern.test(email)
      ? { channel: 'email', identifier: email }
      : null
  }

  const phone = normalizeSaudiPhone(trimmed)

  return phone ? { channel: 'phone', identifier: phone } : null
}

export function isEmailChannel(channel: LoginChannel): boolean {
  return channel === 'email'
}

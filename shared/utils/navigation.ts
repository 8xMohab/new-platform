/**
 * Allows only same-origin, absolute paths. Used for post-login redirects so a
 * crafted `redirect` query parameter cannot send users to another site.
 */
export function sanitizeInternalRedirect(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return null
  }

  return value
}

import type { AuthUser } from '#shared/types/auth'

/**
 * Editorial content belongs to the products and reviews domains without being
 * a product or review row, so write access to either parent collection grants
 * Studio access. Root users bypass ordinary permission checks.
 */
export function canAccessStudio(user: AuthUser): boolean {
  return (
    user.isRoot ||
    user.permissions.includes('products_update') ||
    user.permissions.includes('reviews_update')
  )
}

import type { NuxtError } from '#app'

/** Stable API error codes that have a specific localized message. */
const errorKeys = {
  BATCHES_NUMBER_TAKEN: 'batches.errors.numberTaken',
  BATCHES_NOT_FOUND: 'batches.errors.notFound',
  BATCHES_ARCHIVED: 'batches.errors.archived',
  BATCHES_PRODUCT_UNAVAILABLE: 'batches.errors.productUnavailable',
  BATCHES_LOYALTY_POINTS_REQUIRED: 'batches.errors.loyaltyPointsRequired',
  PRODUCTS_NOT_FOUND: 'products.errors.notFound',
  PRODUCTS_SLUG_TAKEN: 'products.errors.slugTaken',
  PRODUCTS_TRANSLATION_NOT_FOUND: 'products.errors.translationNotFound',
  REVIEWS_NOT_FOUND: 'reviews.errors.notFound',
  REVIEWS_SLUG_TAKEN: 'reviews.errors.slugTaken',
  REVIEWS_CATEGORY_INVALID: 'reviews.errors.categoryInvalid',
  REVIEWS_PRODUCT_INVALID: 'reviews.errors.productInvalid',
  REVIEWS_TRANSLATION_REQUIRED: 'reviews.errors.translationRequired',
  CATEGORIES_NOT_FOUND: 'categories.errors.notFound',
  CATEGORIES_SLUG_TAKEN: 'categories.errors.slugTaken',
  CATEGORIES_TRANSLATION_REQUIRED: 'categories.errors.translationRequired',
  CATEGORIES_IN_USE: 'categories.errors.inUse',
  CATEGORIES_PRODUCT_INVALID: 'categories.errors.productInvalid',
  CATEGORIES_REVIEW_INVALID: 'categories.errors.reviewInvalid',
  NOTIFICATIONS_NOT_FOUND: 'notifications.errors.notFound',
  ROLES_NOT_FOUND: 'roles.errors.notFound',
  ROLES_LABEL_TAKEN: 'roles.errors.labelTaken',
  ROLES_IN_USE: 'roles.errors.inUse',
  USERS_NOT_FOUND: 'users.errors.notFound',
  USERS_EMAIL_TAKEN: 'users.errors.emailTaken',
  USERS_HAS_RECORDS: 'users.errors.hasRecords',
  USERS_CUSTOMER_ROLE: 'users.errors.customerRole',
  USERS_SELF_DELETE: 'users.errors.selfDelete',
  USERS_SELF_STATUS: 'users.errors.selfStatus',
  ITEMS_NOT_FOUND: 'items.errors.notFound',
  ITEMS_HAS_RECORDS: 'items.errors.hasRecords',
  ITEMS_BATCH_ARCHIVED: 'items.errors.batchArchived',
  SEGMENTS_NOT_FOUND: 'segments.errors.notFound',
  CLAIMS_PHONE_INVALID: 'claims.errors.phoneInvalid',
  CLAIMS_SEGMENT_INVALID: 'claims.errors.segmentInvalid',
  CLAIMS_SEGMENT_INVALIDATED: 'claims.errors.segmentInvalidated',
  CLAIMS_INVALID_SECURITY_CODE: 'claims.errors.invalidSecurityCode',
  CLAIMS_UNIT_INVALIDATED: 'claims.errors.unitInvalidated',
  CLAIMS_ALREADY_CLAIMED: 'claims.errors.alreadyClaimed',
  CLAIMS_PHONE_UNAVAILABLE: 'claims.errors.phoneUnavailable',
  CLAIMS_LOYALTY_DISABLED: 'claims.errors.loyaltyDisabled',
  AUTH_OTP_INVALID: 'auth.errors.otpInvalid',
  AUTH_OTP_EXPIRED: 'auth.errors.otpExpired',
  AUTH_OTP_ATTEMPTS_EXCEEDED: 'auth.errors.otpAttemptsExceeded',
  AUTH_OTP_DELIVERY_FAILED: 'auth.errors.otpDeliveryFailed',
  AUTH_ACCOUNT_INACTIVE: 'auth.errors.accountInactive',
} as const

/**
 * Turns an error thrown by `$fetch`/`useFetch` into a localized message.
 * Unknown codes fall back to a generic, validation, or forbidden message.
 */
export function useApiError() {
  const { t } = useI18n()

  return (
    error: unknown,
    fallback: 'errors.generic' | 'errors.validation' = 'errors.generic',
  ): string => {
    const candidate = error as Partial<
      NuxtError<{ code?: string; data?: { code?: string } }>
    > | null
    const body = candidate?.data
    const { code } = (body?.data ?? body ?? {}) as { code?: string }
    const key =
      typeof code === 'string' && Object.hasOwn(errorKeys, code)
        ? errorKeys[code as keyof typeof errorKeys]
        : undefined

    if (key) {
      return t(key)
    }

    return t(candidate?.statusCode === 403 ? 'errors.forbidden' : fallback)
  }
}

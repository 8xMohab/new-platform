import type { NuxtError } from '#app'

/** Stable API error codes that have a specific localized message. */
const errorKeys = {
  BATCHES_NUMBER_TAKEN: 'batches.errors.numberTaken',
  BATCHES_NOT_FOUND: 'batches.errors.notFound',
  BATCHES_ARCHIVED: 'batches.errors.archived',
  BATCHES_PRODUCT_UNAVAILABLE: 'batches.errors.productUnavailable',
  BATCHES_LOYALTY_POINTS_REQUIRED: 'batches.errors.loyaltyPointsRequired',
  BATCHES_REDUNDANCY_PERCENTAGE_REQUIRED:
    'batches.errors.redundancyPercentageRequired',
  PRODUCTS_NOT_FOUND: 'products.errors.notFound',
  PRODUCTS_SKU_TAKEN: 'products.errors.skuTaken',
  PRODUCTS_SLUG_TAKEN: 'products.errors.slugTaken',
  PRODUCTS_CATEGORY_INVALID: 'products.errors.categoryInvalid',
  PRODUCTS_TRANSLATION_NOT_FOUND: 'products.errors.translationNotFound',
  PRODUCTS_TRANSLATION_REQUIRED: 'products.errors.translationRequired',
  PRODUCTS_MEDIA_INVALID: 'products.errors.mediaInvalid',
  REVIEWS_NOT_FOUND: 'reviews.errors.notFound',
  REVIEWS_SLUG_TAKEN: 'reviews.errors.slugTaken',
  REVIEWS_CATEGORY_INVALID: 'reviews.errors.categoryInvalid',
  REVIEWS_PRODUCT_INVALID: 'reviews.errors.productInvalid',
  REVIEWS_MEDIA_INVALID: 'reviews.errors.mediaInvalid',
  REVIEWS_TRANSLATION_REQUIRED: 'reviews.errors.translationRequired',
  MEDIA_NOT_FOUND: 'media.errors.notFound',
  MEDIA_FILE_REQUIRED: 'media.errors.fileRequired',
  MEDIA_FILE_TOO_LARGE: 'media.errors.fileTooLarge',
  MEDIA_UNSUPPORTED_TYPE: 'media.errors.unsupportedType',
  MEDIA_INVALID_IMAGE: 'media.errors.invalidImage',
  MEDIA_INVALID_METADATA: 'media.errors.invalidMetadata',
  MEDIA_IN_USE: 'media.errors.inUse',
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
  PROFILE_IDENTIFIER_INVALID: 'profile.errors.identifierInvalid',
  PROFILE_IDENTIFIER_UNCHANGED: 'profile.errors.identifierUnchanged',
  PROFILE_EMAIL_TAKEN: 'profile.errors.emailTaken',
  PROFILE_PHONE_TAKEN: 'profile.errors.phoneTaken',
  ITEMS_NOT_FOUND: 'items.errors.notFound',
  ITEMS_HAS_RECORDS: 'items.errors.hasRecords',
  ITEMS_BATCH_ARCHIVED: 'items.errors.batchArchived',
  SEGMENTS_NOT_FOUND: 'segments.errors.notFound',
  SEGMENTS_INACTIVE: 'segments.errors.inactive',
  SEGMENTS_UNIT_INVALID: 'segments.errors.unitInvalid',
  SEGMENTS_NO_RESERVE_CODES: 'segments.errors.noReserveCodes',
  SEGMENTS_INVALID_SECURITY_CODE: 'segments.errors.invalidSecurityCode',
  SEGMENTS_REVOKED_SECURITY_CODE: 'segments.errors.revokedSecurityCode',
  SEGMENTS_NO_REPLACEMENT_CODES: 'segments.errors.noReplacementCodes',
  SEGMENTS_REPLACEMENT_NOT_ACTIVE: 'segments.errors.replacementNotActive',
  SEGMENTS_REPLACE_CODE_NOT_FOUND: 'segments.errors.replaceCodeNotFound',
  SEGMENTS_REPLACEMENT_NOT_FOUND: 'segments.errors.replacementNotFound',
  SEGMENTS_REPLACEMENT_BATCH_NOT_FOUND:
    'segments.errors.replacementBatchNotFound',
  SEGMENTS_TOO_MANY_REPLACEMENT_CODES:
    'segments.errors.tooManyReplacementCodes',
  CLAIMS_NOT_FOUND: 'claims.errors.notFound',
  CLAIMS_ALREADY_REVOKED: 'claims.errors.alreadyRevoked',
  CLAIMS_NOT_REVOKED: 'claims.errors.notRevoked',
  CLAIMS_INSUFFICIENT_POINTS: 'claims.errors.insufficientPoints',
  CLAIMS_CODE_NOT_FOUND: 'claims.errors.codeNotFound',
  INVALIDATIONS_NOT_FOUND: 'invalidations.errors.notFound',
  INVALIDATIONS_REASON_INVALID: 'invalidations.errors.reasonInvalid',
  INVALIDATIONS_CODE_NOT_FOUND: 'invalidations.errors.codeNotFound',
  INVALIDATIONS_ALREADY_EXISTS: 'invalidations.errors.alreadyExists',
  INVALIDATIONS_INVALID_SECURITY_CODE:
    'invalidations.errors.invalidSecurityCode',
  INVALIDATIONS_REVOKED_SECURITY_CODE:
    'invalidations.errors.revokedSecurityCode',
  CLAIMS_PHONE_INVALID: 'claims.errors.phoneInvalid',
  CLAIMS_SEGMENT_INVALID: 'claims.errors.segmentInvalid',
  CLAIMS_SEGMENT_INVALIDATED: 'claims.errors.segmentInvalidated',
  CLAIMS_INVALID_SECURITY_CODE: 'claims.errors.invalidSecurityCode',
  CLAIMS_VERIFICATION_REQUIRED: 'claims.errors.verificationRequired',
  CLAIMS_UNIT_INVALIDATED: 'claims.errors.unitInvalidated',
  CLAIMS_ALREADY_CLAIMED: 'claims.errors.alreadyClaimed',
  CLAIMS_PHONE_UNAVAILABLE: 'claims.errors.phoneUnavailable',
  CLAIMS_LOYALTY_DISABLED: 'claims.errors.loyaltyDisabled',
  SHOP_ITEMS_NOT_FOUND: 'shop.errors.itemsNotFound',
  SHOP_ITEM_UNAVAILABLE: 'shop.errors.itemUnavailable',
  SHOP_OUT_OF_STOCK: 'shop.errors.outOfStock',
  SHOP_INSUFFICIENT_POINTS: 'shop.errors.insufficientPoints',
  SHOP_ORDERS_NOT_FOUND: 'shop.errors.ordersNotFound',
  SHOP_ORDERS_ALREADY_REFUNDED: 'shop.errors.orderAlreadyRefunded',
  SHOP_ORDERS_NOT_REFUNDABLE: 'shop.errors.orderNotRefundable',
  INVENTORY_NOT_FOUND: 'shop.errors.inventoryNotFound',
  INVENTORY_NOT_AVAILABLE: 'shop.errors.inventoryNotAvailable',
  INVENTORY_EXPIRED: 'shop.errors.inventoryExpired',
  SHOP_TRANSLATION_REQUIRED: 'adminShop.errors.translationRequired',
  SHOP_MEDIA_INVALID: 'adminShop.errors.mediaInvalid',
  SHOP_ITEMS_HAS_RECORDS: 'adminShop.errors.hasRecords',
  LOYALTY_CUSTOMER_REQUIRED: 'adminShop.errors.customerRequired',
  LOYALTY_INSUFFICIENT_POINTS: 'adminShop.errors.insufficientPoints',
  AUTH_OTP_INVALID: 'auth.errors.otpInvalid',
  AUTH_OTP_EXPIRED: 'auth.errors.otpExpired',
  AUTH_OTP_ATTEMPTS_EXCEEDED: 'auth.errors.otpAttemptsExceeded',
  AUTH_OTP_RESEND_COOLDOWN: 'auth.errors.otpResendCooldown',
  AUTH_OTP_DELIVERY_FAILED: 'auth.errors.otpDeliveryFailed',
  AUTH_ACCOUNT_INACTIVE: 'auth.errors.accountInactive',
  BULK_FILE_EMPTY: 'bulk.errors.fileEmpty',
  BULK_INVALID_HEADER: 'bulk.errors.invalidHeader',
  BULK_TOO_MANY_LINES: 'bulk.errors.tooManyLines',
  BULK_INVALID_CONFIG: 'bulk.errors.invalidConfig',
  BULK_INVALID_PROCESS_TYPE: 'bulk.errors.invalidProcessType',
  BULK_MISSING_FIELDS: 'bulk.errors.missingFields',
  RATE_LIMITED: 'errors.rateLimited',
  REQUEST_BODY_TOO_LARGE: 'errors.requestBodyTooLarge',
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

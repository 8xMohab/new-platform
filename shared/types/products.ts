import type { SupportedLocale } from '../config/locales'

/** Name and slug of a translated entity, in the locale that actually resolved. */
export interface PublicCategory {
  id: string
  name: string
  slug: string
  locale: SupportedLocale
}

export interface PublicProduct {
  id: string
  name: string
  slug: string
  locale: SupportedLocale
  brand: string
  /** Excerpt of the description, derived server-side for compact cards. */
  shortDescription: string
  categories: PublicCategory[]
}

export interface PublicReview {
  id: string
  title: string
  slug: string
  locale: SupportedLocale
  description: string
}

export interface PublicProductDetail extends PublicProduct {
  description: string
  /** Markdown content path for the resolved translation, when one is linked. */
  contentPath: string | null
  /** Published reviews linked to any of the product's categories. */
  reviews: PublicReview[]
}

export interface PublicProductPage {
  items: PublicProduct[]
  /** Keyset cursor for the next page, or null when the list is exhausted. */
  nextCursor: string | null
}

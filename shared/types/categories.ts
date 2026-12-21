import type { SupportedLocale } from '../config/locales'
import type { PublicProduct } from './products'
import type { PublicReviewSummary, ReviewStatus } from './reviews'

/** Name and slug of a translated entity, in the locale that actually resolved. */
export interface PublicCategory {
  id: string
  name: string
  slug: string
  locale: SupportedLocale
}

/** Public category page with its active products and published reviews. */
export interface PublicCategoryDetail extends PublicCategory {
  description: string
  products: PublicProduct[]
  reviews: PublicReviewSummary[]
}

export interface AdminCategoryTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
}

export interface AdminCategoryProduct {
  id: string
  sku: string
  brand: string
  name: string
  status: boolean
}

export interface AdminCategoryReview {
  id: string
  status: ReviewStatus
  title: string
  slug: string
}

export interface AdminCategory {
  id: string
  status: boolean
  createdAt: string
  updatedAt: string
  translations: AdminCategoryTranslation[]
  productCount: number
  reviewCount: number
}

export interface AdminCategoryDetail extends AdminCategory {
  products: AdminCategoryProduct[]
  reviews: AdminCategoryReview[]
}

export interface AdminCategoryOptions {
  products: AdminCategoryProduct[]
  reviews: AdminCategoryReview[]
}

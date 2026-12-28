import type { SupportedLocale } from '../config/locales'
import type { PublicCategory } from './categories'
import type { PublicReview } from './reviews'

export interface PublicProduct {
  id: string
  name: string
  slug: string
  locale: SupportedLocale
  brand: string
  /** Excerpt of the description, derived server-side for compact cards. */
  shortDescription: string
  /** Public media URL for the product image, when one is assigned. */
  imageUrl: string | null
  /** Optional alt text for the product image. */
  imageAlt: string | null
  categories: PublicCategory[]
}

export interface PublicProductDetail extends PublicProduct {
  description: string
  /** Rendered detailed Markdown content for the resolved translation, if any. */
  contentHtml: string | null
  /** Latest published reviews: direct product links first, then category links. */
  reviews: PublicReview[]
  /** Category used for the product page's review suggestions and "view more" link. */
  reviewCategory: PublicCategory | null
}

export interface PublicProductPage {
  items: PublicProduct[]
  /** Keyset cursor for the next page, or null when the list is exhausted. */
  nextCursor: string | null
}

export interface AdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  content: string | null
}

export interface AdminProductCategory {
  id: string
  name: string
  slug: string
}

export interface AdminProduct {
  id: string
  sku: string
  brand: string
  status: boolean
  imageMediaId: string | null
  imageUrl: string | null
  imageAlt: string | null
  createdAt: string
  updatedAt: string
  translations: AdminProductTranslation[]
  categories: AdminProductCategory[]
}

export interface AdminProductOptions {
  categories: AdminProductCategory[]
  brands: string[]
}

export interface SaveAdminProductTranslation {
  locale: SupportedLocale
  name: string
  slug: string
  description: string
  content?: string | null
}

export interface SaveAdminProductInput {
  sku: string
  brand: string
  status: boolean
  imageMediaId?: string | null
  categoryIds: string[]
  translations: SaveAdminProductTranslation[]
}

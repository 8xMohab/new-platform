import type { SupportedLocale } from '../config/locales'
import type { PublicCategory } from './categories'

export type ReviewStatus = 'draft' | 'published' | 'archived'

export interface PublicReview {
  id: string
  title: string
  slug: string
  locale: SupportedLocale
  description: string
  coverImageUrl: string | null
  coverImageAlt: string | null
}

export interface PublicReviewSummary extends PublicReview {
  publishedAt: string
  categories: PublicCategory[]
}

export interface PublicReviewProduct {
  id: string
  name: string
  slug: string
  brand: string
  locale: SupportedLocale
}

export interface PublicReviewDetail extends PublicReviewSummary {
  contentHtml: string
  products: PublicReviewProduct[]
}

export interface AdminReviewTranslation {
  locale: SupportedLocale
  title: string
  slug: string
  description: string
  content: string
}

export interface AdminReviewOptionCategory {
  id: string
  name: string
  slug: string
}

export interface AdminReviewOptionProduct {
  id: string
  sku: string
  brand: string
  name: string
  status: boolean
}

export interface AdminReviewOptions {
  categories: AdminReviewOptionCategory[]
  products: AdminReviewOptionProduct[]
}

export interface AdminReview {
  id: string
  status: ReviewStatus
  coverImageUrl: string | null
  coverMediaId: string | null
  coverImageAlt: string | null
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  translations: AdminReviewTranslation[]
  categories: AdminReviewOptionCategory[]
  products: AdminReviewOptionProduct[]
}

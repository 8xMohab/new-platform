import type { SupportedLocale } from '../config/locales'

export type SiteState = 'live' | 'coming_soon' | 'maintenance'

export interface SiteRibbon {
  enabled: boolean
  message: string | null
}

export interface PublicSiteStatus {
  state: SiteState
  ribbon: SiteRibbon
}

export interface SiteControlTranslation {
  locale: SupportedLocale
  message: string
}

export interface AdminSiteControl {
  state: SiteState
  ribbonEnabled: boolean
  translations: SiteControlTranslation[]
  updatedAt: string
}

export interface SaveSiteControlPayload {
  state: SiteState
  ribbonEnabled: boolean
  translations: SiteControlTranslation[]
}

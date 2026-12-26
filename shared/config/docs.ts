export type DocAudience = 'admin' | 'developer' | 'all'

export interface DocPageDefinition {
  slug:
    | 'verification'
    | 'claims-invalidations'
    | 'loyalty-shop'
    | 'bulk-operations'
    | 'catalogue-content'
    | 'site-control'
    | 'access-security'
    | 'developer-guide'
  icon: string
  audience: DocAudience
}

export const docsHomePath = '/admin/docs'

export const docPages: readonly DocPageDefinition[] = [
  {
    slug: 'verification',
    icon: 'i-lucide-shield-check',
    audience: 'admin',
  },
  {
    slug: 'claims-invalidations',
    icon: 'i-lucide-badge-check',
    audience: 'admin',
  },
  {
    slug: 'loyalty-shop',
    icon: 'i-lucide-store',
    audience: 'admin',
  },
  {
    slug: 'bulk-operations',
    icon: 'i-lucide-file-spreadsheet',
    audience: 'admin',
  },
  {
    slug: 'catalogue-content',
    icon: 'i-lucide-newspaper',
    audience: 'admin',
  },
  {
    slug: 'site-control',
    icon: 'i-lucide-construction',
    audience: 'admin',
  },
  {
    slug: 'access-security',
    icon: 'i-lucide-key-round',
    audience: 'admin',
  },
  {
    slug: 'developer-guide',
    icon: 'i-lucide-code-2',
    audience: 'developer',
  },
] as const

export type DocSlug = (typeof docPages)[number]['slug']

export function isDocSlug(value: string): value is DocSlug {
  return docPages.some((page) => page.slug === value)
}

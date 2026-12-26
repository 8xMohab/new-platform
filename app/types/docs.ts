import type { DocAudience, DocSlug } from '#shared/config/docs'

export type DocCalloutTone = 'info' | 'warning' | 'success' | 'error'

export interface DocBlock {
  type: 'paragraph' | 'list' | 'steps' | 'table' | 'callout' | 'code'
  title?: string
  text?: string
  items?: string[]
  headers?: string[]
  rows?: string[][]
  tone?: DocCalloutTone
}

export interface DocSection {
  id: string
  title: string
  blocks: DocBlock[]
}

export interface DocPageContent {
  title: string
  summary: string
  sections: DocSection[]
}

export interface DocsMessages {
  meta: {
    title: string
    description: string
  }
  nav: {
    label: string
    group: string
    home: string
  } & Record<DocSlug, string>
  audience: Record<DocAudience, string>
  home: {
    eyebrow: string
    title: string
    description: string
    searchLabel: string
    searchPlaceholder: string
    allGuides: string
    guideCount: string
    sectionCount: string
    noResultsTitle: string
    noResultsDescription: string
    sections: DocSection[]
  }
  article: {
    onThisPage: string
    previous: string
    next: string
  }
  pages: Record<DocSlug, DocPageContent>
}

import {
  docPages,
  docsHomePath,
  isDocSlug,
  type DocPageDefinition,
  type DocSlug,
} from '#shared/config/docs'
import type { DocsMessages } from '~/types/docs'

function isMessageAst(value: unknown): boolean {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof (value as { type?: unknown }).type === 'number' &&
    'body' in (value as object)
  )
}

function resolveLocalizedValue(
  value: unknown,
  resolve: (value: never) => string,
): unknown {
  if (
    typeof value === 'string' ||
    typeof value === 'function' ||
    isMessageAst(value)
  ) {
    return resolve(value as never)
  }

  if (Array.isArray(value)) {
    return value.map((item) => resolveLocalizedValue(item, resolve))
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveLocalizedValue(item, resolve),
      ]),
    )
  }

  return value
}

export interface DocsNavItem {
  key: string
  label: string
  to: string
  icon: string
}

export function useDocs() {
  const { t, tm, rt, locale } = useI18n()

  const docs = computed<DocsMessages>(() => {
    void locale.value

    return resolveLocalizedValue(tm('docs'), (value) =>
      rt(value),
    ) as DocsMessages
  })

  const navItems = computed<DocsNavItem[]>(() => [
    {
      key: 'home',
      label: t('docs.nav.home'),
      to: docsHomePath,
      icon: 'i-lucide-book-open-text',
    },
    ...docPages.map((page) => ({
      key: page.slug,
      label: t(`docs.nav.${page.slug}`),
      to: `${docsHomePath}/${page.slug}`,
      icon: page.icon,
    })),
  ])

  function pageDefinition(slug: DocSlug): DocPageDefinition {
    return docPages.find((page) => page.slug === slug)!
  }

  return {
    docs,
    navItems,
    docPages,
    docsHomePath,
    isDocSlug,
    pageDefinition,
  }
}

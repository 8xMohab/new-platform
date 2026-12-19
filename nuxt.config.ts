import {
  defaultLocale,
  fallbackLocale,
  supportedLocales,
} from './shared/config/locales'
import { normalizeMarkdownHeadings } from './server/utils/content-headings'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/i18n',
    'nuxt-auth-utils',
    'nuxt-studio',
  ],
  css: ['~/assets/css/main.css'],
  content: {
    // Node 22 ships a native SQLite driver; avoid a native build dependency.
    experimental: { sqliteConnector: 'native' },
  },
  hooks: {
    // The page already renders the entity title as h1, so editorial Markdown
    // starts at h2. Raw Markdown is adjusted before Nuxt Content parses it.
    'content:file:beforeParse'(context) {
      if (context.file.path?.endsWith('.md')) {
        context.file.body = normalizeMarkdownHeadings(context.file.body)
      }
    },
  },
  studio: {
    route: '/_studio',
    repository: {
      provider: 'github',
      owner: '8xMohab',
      repo: 'new-platform',
      branch: 'master',
    },
  },
  ui: {
    fonts: false,
    eslint: {
      rules: {
        'enforce-logical-properties': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error',
      },
    },
  },
  i18n: {
    defaultLocale,
    strategy: 'prefix_except_default',
    locales: supportedLocales.map(({ code, language, name, dir, file }) => ({
      code,
      language,
      name,
      dir,
      file,
    })),
    restructureDir: 'localization',
    langDir: '.',
    detectBrowserLanguage: {
      fallbackLocale,
      redirectOn: 'root',
      useCookie: true,
    },
    experimental: {
      typedOptionsAndMessages: 'default',
    },
  },
})

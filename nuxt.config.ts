import {
  defaultLocale,
  fallbackLocale,
  supportedLocales,
} from './shared/config/locales'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/i18n', 'nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    session: {
      // Absolute lifetime for both the browser cookie and sealed value.
      maxAge: 60 * 60 * 24 * 7,
    },
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' },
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

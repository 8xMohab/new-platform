import type { Permission } from '#shared/permissions'

declare module 'nuxt/app' {
  interface PageMeta {
    /**
     * One permission (or any of several) required to render the page.
     * Root users bypass the check; the backend remains authoritative.
     */
    requiredPermission?: Permission | Permission[]
  }
}

export {}

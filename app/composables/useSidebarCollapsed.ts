/**
 * Persisted desktop sidebar state. The sidebar is expanded by default and can
 * be collapsed to an icon rail on large screens.
 */
export function useSidebarCollapsed() {
  return useCookie<boolean>('sidebar-collapsed', {
    default: () => false,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
}

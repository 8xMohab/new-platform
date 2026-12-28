import {
  defaultThemePreset,
  isThemePresetId,
  type ThemePresetId,
} from '#shared/config/themes'

/**
 * Persisted visual theme preset. Color mode (light/dark/system) is managed
 * separately by Nuxt's color mode composable.
 */
export function useThemePreset() {
  const cookie = useCookie<ThemePresetId | null>('theme-preset', {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    secure: import.meta.env.PROD,
  })

  const theme = useState<ThemePresetId>('theme-preset', () =>
    isThemePresetId(cookie.value) ? cookie.value : defaultThemePreset,
  )

  function setTheme(value: ThemePresetId) {
    if (!isThemePresetId(value)) return
    theme.value = value
    cookie.value = value
  }

  return { theme, setTheme }
}

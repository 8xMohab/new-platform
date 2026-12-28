export const themePresetIds = ['aegis', 'lumiere', 'monolith'] as const

export type ThemePresetId = (typeof themePresetIds)[number]

export const defaultThemePreset: ThemePresetId = 'aegis'

export const themePresets: Record<
  ThemePresetId,
  { swatches: readonly string[] }
> = {
  aegis: {
    swatches: ['#0369a1', '#eef6fb', '#0f766e', '#0c2433'],
  },
  lumiere: {
    swatches: ['#9f3558', '#f3e9e6', '#3f7d75', '#281920'],
  },
  monolith: {
    swatches: ['#000000', '#ffffff', '#000000', '#ffffff'],
  },
}

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return (
    typeof value === 'string' &&
    (themePresetIds as readonly string[]).includes(value)
  )
}

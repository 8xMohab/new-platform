<script setup lang="ts">
import { useId } from 'vue'
import {
  themePresetIds,
  themePresets,
  type ThemePresetId,
} from '#shared/config/themes'

const { t } = useI18n()
const colorMode = useColorMode()
const { theme, setTheme } = useThemePreset()
const id = useId()

const modeOptions = [
  { value: 'light', labelKey: 'appearance.mode.light', icon: 'i-lucide-sun' },
  { value: 'dark', labelKey: 'appearance.mode.dark', icon: 'i-lucide-moon' },
  {
    value: 'system',
    labelKey: 'appearance.mode.system',
    icon: 'i-lucide-monitor',
  },
] as const

const themeOptions = computed(() =>
  themePresetIds.map((value) => ({
    value,
    name: t(`appearance.themes.${value}.name`),
    description: t(`appearance.themes.${value}.description`),
    swatches: themePresets[value].swatches,
  })),
)

function selectTheme(value: ThemePresetId) {
  setTheme(value)
}
</script>

<template>
  <div class="space-y-4">
    <ClientOnly>
      <fieldset>
        <legend
          class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase rtl:tracking-normal"
        >
          {{ t('appearance.mode.legend') }}
        </legend>
        <div class="grid grid-cols-3 gap-2">
          <label
            v-for="option in modeOptions"
            :key="option.value"
            class="relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-2 py-2 text-xs font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
            :class="
              colorMode.preference === option.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-default text-muted hover:bg-elevated/60 hover:text-default'
            "
          >
            <input
              type="radio"
              class="sr-only"
              :name="`${id}-mode`"
              :value="option.value"
              :checked="colorMode.preference === option.value"
              @change="colorMode.preference = option.value"
            />
            <UIcon :name="option.icon" class="size-4" aria-hidden="true" />
            <span>{{ t(option.labelKey) }}</span>
            <UIcon
              v-if="colorMode.preference === option.value"
              name="i-lucide-check"
              class="absolute top-1 end-1 size-3"
              aria-hidden="true"
            />
          </label>
        </div>
      </fieldset>

      <template #fallback>
        <fieldset class="relative" aria-busy="true">
          <legend
            class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase rtl:tracking-normal"
          >
            {{ t('appearance.mode.legend') }}
          </legend>
          <span class="sr-only" role="status">{{ t('common.loading') }}</span>
          <div class="grid grid-cols-3 gap-2">
            <span
              v-for="option in modeOptions"
              :key="option.value"
              class="flex flex-col items-center justify-center gap-1 rounded-md border border-default px-2 py-2 text-xs font-medium text-muted"
            >
              <UIcon :name="option.icon" class="size-4" aria-hidden="true" />
              <span>{{ t(option.labelKey) }}</span>
            </span>
          </div>
        </fieldset>
      </template>
    </ClientOnly>

    <fieldset>
      <legend
        class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase rtl:tracking-normal"
      >
        {{ t('appearance.themes.legend') }}
      </legend>
      <div class="grid gap-2">
        <label
          v-for="option in themeOptions"
          :key="option.value"
          class="relative flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
          :class="
            theme === option.value
              ? 'border-primary bg-primary/10'
              : 'border-default hover:bg-elevated/60'
          "
        >
          <input
            type="radio"
            class="sr-only"
            :name="`${id}-theme`"
            :value="option.value"
            :checked="theme === option.value"
            @change="selectTheme(option.value)"
          />
          <span
            class="grid size-9 shrink-0 grid-cols-2 gap-0.5 rounded-lg border border-default bg-default p-1"
            aria-hidden="true"
          >
            <span
              v-for="(color, index) in option.swatches"
              :key="index"
              class="size-full rounded-full border border-default"
              :style="{ backgroundColor: color }"
            />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium text-highlighted">
              {{ option.name }}
            </span>
            <span class="mt-0.5 block text-xs leading-4 text-muted">
              {{ option.description }}
            </span>
          </span>
          <UIcon
            v-if="theme === option.value"
            name="i-lucide-check"
            class="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
        </label>
      </div>
    </fieldset>
  </div>
</template>

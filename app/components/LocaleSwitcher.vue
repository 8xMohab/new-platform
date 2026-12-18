<script setup lang="ts">
withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)

const { locale, locales, setLocale, t } = useI18n()

const localeMenuItems = computed(() =>
  locales.value.map((availableLocale) => ({
    label: availableLocale.name || availableLocale.code,
    icon: locale.value === availableLocale.code ? 'i-lucide-check' : undefined,
    onSelect: () => setLocale(availableLocale.code),
  })),
)
</script>

<template>
  <UDropdownMenu
    v-if="compact"
    :items="localeMenuItems"
    :content="{ align: 'start' }"
  >
    <UButton
      icon="i-lucide-languages"
      color="neutral"
      variant="ghost"
      square
      :aria-label="t('languageSwitcher.label')"
    />
  </UDropdownMenu>

  <nav
    v-else
    class="flex items-center gap-1 rounded-lg border border-default p-1"
    :aria-label="t('languageSwitcher.label')"
  >
    <UIcon name="i-lucide-languages" class="mx-2 size-4 text-muted" />
    <UButton
      v-for="availableLocale in locales"
      :key="availableLocale.code"
      type="button"
      :aria-label="
        t('languageSwitcher.switchTo', {
          locale: availableLocale.name || availableLocale.code,
        })
      "
      :aria-current="locale === availableLocale.code ? 'page' : undefined"
      :color="locale === availableLocale.code ? 'primary' : 'neutral'"
      :variant="locale === availableLocale.code ? 'soft' : 'ghost'"
      size="sm"
      @click="setLocale(availableLocale.code)"
    >
      {{ availableLocale.name }}
    </UButton>
  </nav>
</template>

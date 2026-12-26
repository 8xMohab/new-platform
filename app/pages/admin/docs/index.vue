<script setup lang="ts">
import { computed, ref } from 'vue'
import { docsHomePath } from '#shared/config/docs'

const { t, n } = useI18n()
const localePath = useLocalePath()
const { docs, docPages } = useDocs()

const search = ref('')

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value]
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => collectStrings(item))
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((item) => collectStrings(item))
  }

  return []
}

const normalizedSearch = computed(() => search.value.trim().toLocaleLowerCase())

const filteredPages = computed(() =>
  docPages
    .map((definition) => {
      const page = docs.value.pages[definition.slug]

      return {
        definition,
        page,
        searchable: collectStrings(page).join(' ').toLocaleLowerCase(),
      }
    })
    .filter(
      (entry) =>
        !normalizedSearch.value ||
        entry.searchable.includes(normalizedSearch.value),
    ),
)

useSeoMeta({
  title: () => t('docs.meta.title'),
  description: () => docs.value.home.description,
})
</script>

<template>
  <div>
    <AppBreadcrumbs :items="[{ label: t('docs.nav.group') }]" />

    <div class="mt-6">
      <p class="text-sm font-medium text-primary">
        {{ docs.home.eyebrow }}
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-balance">
        {{ docs.home.title }}
      </h1>
      <p class="mt-3 max-w-3xl leading-7 text-muted">
        {{ docs.home.description }}
      </p>
      <UBadge color="primary" variant="subtle" size="lg" class="mt-4">
        <UIcon name="i-lucide-library-big" class="size-4" />
        {{ t('docs.home.guideCount', { count: n(docPages.length) }) }}
      </UBadge>
    </div>

    <UCard class="mt-8" :ui="{ body: 'p-5 sm:p-6' }">
      <div class="space-y-8">
        <section
          v-for="section in docs.home.sections"
          :id="section.id"
          :key="section.id"
          class="scroll-mt-24"
        >
          <h2 class="text-xl font-semibold tracking-tight">
            {{ section.title }}
          </h2>
          <AdminDocBlocks :blocks="section.blocks" class="mt-4" />
        </section>
      </div>
    </UCard>

    <section class="mt-10" aria-labelledby="docs-guides-heading">
      <div
        class="flex flex-wrap items-end justify-between gap-4 border-b border-default pb-4"
      >
        <div>
          <h2 id="docs-guides-heading" class="text-2xl font-semibold">
            {{ docs.home.allGuides }}
          </h2>
        </div>

        <UFormField
          :label="docs.home.searchLabel"
          name="docsSearch"
          class="w-full sm:max-w-sm"
        >
          <UInput
            v-model="search"
            icon="i-lucide-search"
            type="search"
            class="w-full"
            :placeholder="docs.home.searchPlaceholder"
            data-testid="docs-search"
          />
        </UFormField>
      </div>

      <div
        v-if="filteredPages.length"
        class="motion-stagger mt-6 grid gap-4 md:grid-cols-2"
      >
        <NuxtLink
          v-for="entry in filteredPages"
          :key="entry.definition.slug"
          :to="localePath(`${docsHomePath}/${entry.definition.slug}`)"
          class="group"
          :data-testid="`docs-card-${entry.definition.slug}`"
        >
          <UCard
            class="motion-card h-full transition-colors group-hover:bg-elevated/40"
            :ui="{ body: 'flex h-full flex-col p-5' }"
          >
            <div class="flex items-start justify-between gap-3">
              <span
                class="motion-icon flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <UIcon :name="entry.definition.icon" class="size-5" />
              </span>
              <UBadge color="neutral" variant="subtle" size="sm">
                {{ docs.audience[entry.definition.audience] }}
              </UBadge>
            </div>

            <h3 class="mt-4 text-lg font-semibold text-highlighted">
              {{ entry.page.title }}
            </h3>
            <p class="mt-2 flex-1 text-sm leading-6 text-muted">
              {{ entry.page.summary }}
            </p>

            <div
              class="mt-4 flex items-center justify-between gap-2 text-xs text-muted"
            >
              <span>
                {{
                  t('docs.home.sectionCount', {
                    count: n(entry.page.sections.length),
                  })
                }}
              </span>
              <UIcon
                name="i-lucide-arrow-right"
                class="motion-arrow size-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </div>
          </UCard>
        </NuxtLink>
      </div>

      <UAlert
        v-else
        class="mt-6"
        color="neutral"
        variant="soft"
        icon="i-lucide-search-x"
        :title="docs.home.noResultsTitle"
        :description="docs.home.noResultsDescription"
      />
    </section>
  </div>
</template>

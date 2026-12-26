<script setup lang="ts">
import type { DocSlug } from '#shared/config/docs'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { docs, docPages, isDocSlug, pageDefinition } = useDocs()

const slug = computed(() => String(route.params.slug ?? ''))

if (!isDocSlug(slug.value)) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const currentSlug = computed(() => slug.value as DocSlug)
const definition = computed(() => pageDefinition(currentSlug.value))
const page = computed(() => docs.value.pages[currentSlug.value])

const currentIndex = computed(() =>
  docPages.findIndex((entry) => entry.slug === currentSlug.value),
)
const previousDoc = computed(() =>
  currentIndex.value > 0 ? docPages[currentIndex.value - 1] : null,
)
const nextDoc = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < docPages.length - 1
    ? docPages[currentIndex.value + 1]
    : null,
)

const breadcrumbs = computed(() => [
  { label: t('docs.nav.group'), to: '/admin/docs' },
  { label: page.value.title },
])

function docTitle(target: (typeof docPages)[number]): string {
  return docs.value.pages[target.slug].title
}

useSeoMeta({
  title: () => page.value.title,
  description: () => page.value.summary,
})
</script>

<template>
  <article>
    <AppBreadcrumbs :items="breadcrumbs" />

    <header class="mt-6">
      <div class="flex flex-wrap items-center gap-3">
        <span
          class="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <UIcon :name="definition.icon" class="size-6" />
        </span>
        <UBadge color="primary" variant="subtle">
          {{ docs.audience[definition.audience] }}
        </UBadge>
        <UBadge color="neutral" variant="subtle">
          {{
            t('docs.home.sectionCount', {
              count: page.sections.length,
            })
          }}
        </UBadge>
      </div>

      <h1 class="mt-4 text-3xl font-bold tracking-tight text-balance">
        {{ page.title }}
      </h1>
      <p class="mt-3 max-w-3xl text-base leading-7 text-muted">
        {{ page.summary }}
      </p>
    </header>

    <UCard class="mt-6" :ui="{ body: 'p-4 sm:p-5' }">
      <p class="text-xs font-semibold tracking-wide text-muted uppercase">
        {{ docs.article.onThisPage }}
      </p>
      <nav class="mt-3" :aria-label="docs.article.onThisPage">
        <ul class="flex flex-wrap gap-x-4 gap-y-2">
          <li v-for="section in page.sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              class="text-sm text-muted underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              {{ section.title }}
            </a>
          </li>
        </ul>
      </nav>
    </UCard>

    <div class="mt-8 space-y-10">
      <section
        v-for="section in page.sections"
        :id="section.id"
        :key="section.id"
        class="scroll-mt-24"
      >
        <h2 class="text-2xl font-semibold tracking-tight">
          {{ section.title }}
        </h2>
        <AdminDocBlocks :blocks="section.blocks" class="mt-4" />
      </section>
    </div>

    <nav
      class="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-default pt-6"
      :aria-label="docs.nav.label"
    >
      <NuxtLink
        v-if="previousDoc"
        :to="localePath(`/admin/docs/${previousDoc.slug}`)"
        class="group flex max-w-sm items-center gap-3 rounded-lg p-2 text-start transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UIcon
          name="i-lucide-arrow-left"
          class="size-4 shrink-0 text-muted rtl:rotate-180"
          aria-hidden="true"
        />
        <span class="min-w-0">
          <span class="block text-xs text-muted">
            {{ docs.article.previous }}
          </span>
          <span class="mt-0.5 block truncate text-sm font-medium">
            {{ docTitle(previousDoc) }}
          </span>
        </span>
      </NuxtLink>
      <span v-else />

      <NuxtLink
        v-if="nextDoc"
        :to="localePath(`/admin/docs/${nextDoc.slug}`)"
        class="group flex max-w-sm items-center gap-3 rounded-lg p-2 text-end transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span class="min-w-0">
          <span class="block text-xs text-muted">
            {{ docs.article.next }}
          </span>
          <span class="mt-0.5 block truncate text-sm font-medium">
            {{ docTitle(nextDoc) }}
          </span>
        </span>
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 shrink-0 text-muted rtl:rotate-180"
          aria-hidden="true"
        />
      </NuxtLink>
    </nav>
  </article>
</template>

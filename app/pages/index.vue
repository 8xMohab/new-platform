<script setup lang="ts">
import type { PublicCategory } from '#shared/types/categories'

const { t, locale } = useI18n()
const localePath = useLocalePath()

type MilestoneStatus = 'complete' | 'upcoming'

interface Milestone {
  key: string
  status: MilestoneStatus
}

const milestones: Milestone[] = [
  { key: 'foundation', status: 'complete' },
  { key: 'identity', status: 'complete' },
  { key: 'catalog', status: 'complete' },
  { key: 'production', status: 'complete' },
  { key: 'loyalty', status: 'complete' },
  { key: 'shop', status: 'upcoming' },
]

const exploreEntries = [
  { key: 'products', to: '/products', icon: 'i-lucide-package' },
  { key: 'reviews', to: '/reviews', icon: 'i-lucide-newspaper' },
  { key: 'shop', to: '/shop', icon: 'i-lucide-shopping-bag' },
  { key: 'account', to: '/account', icon: 'i-lucide-user-round' },
] as const

const { data: categories, pending: categoriesPending } = useLazyFetch<
  PublicCategory[]
>('/api/categories', {
  query: { locale },
})

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
})
</script>

<template>
  <UContainer class="py-16 sm:py-24">
    <section class="motion-rise mx-auto max-w-3xl text-center">
      <UBadge color="primary" variant="soft" size="lg">
        <UIcon name="i-lucide-sparkles" class="size-4" />
        {{ t('home.eyebrow') }}
      </UBadge>

      <h1
        class="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-6xl"
      >
        {{ t('home.title') }}
      </h1>
      <p
        class="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted text-pretty"
      >
        {{ t('home.description') }}
      </p>
    </section>

    <section class="mt-16" aria-labelledby="home-milestones-heading">
      <h2 id="home-milestones-heading" class="text-2xl font-semibold">
        {{ t('home.milestones.title') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('home.milestones.description') }}
      </p>

      <ol class="motion-stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <li v-for="milestone in milestones" :key="milestone.key">
          <UCard class="motion-card group h-full">
            <div class="flex items-start gap-4">
              <span
                class="motion-icon flex size-10 shrink-0 items-center justify-center rounded-full"
                :class="
                  milestone.status === 'complete'
                    ? 'bg-success/10 text-success'
                    : 'bg-elevated text-dimmed'
                "
                aria-hidden="true"
              >
                <UIcon
                  :name="
                    milestone.status === 'complete'
                      ? 'i-lucide-circle-check'
                      : 'i-lucide-circle-dashed'
                  "
                  class="size-5"
                />
              </span>

              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="font-semibold">
                    {{ t(`home.milestones.items.${milestone.key}.title`) }}
                  </h3>
                  <UBadge
                    :color="
                      milestone.status === 'complete' ? 'success' : 'neutral'
                    "
                    variant="subtle"
                    size="sm"
                  >
                    {{ t(`home.milestones.status.${milestone.status}`) }}
                  </UBadge>
                </div>
                <p class="mt-2 text-sm leading-6 text-muted">
                  {{ t(`home.milestones.items.${milestone.key}.description`) }}
                </p>
              </div>
            </div>
          </UCard>
        </li>
      </ol>
    </section>

    <section
      v-if="categoriesPending || categories?.length"
      class="mt-16"
      aria-labelledby="home-categories-heading"
    >
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="home-categories-heading" class="text-2xl font-semibold">
            {{ t('home.categories.title') }}
          </h2>
          <p class="mt-2 max-w-2xl leading-7 text-muted">
            {{ t('home.categories.description') }}
          </p>
        </div>
        <UButton
          :to="localePath('/products')"
          color="neutral"
          variant="link"
          trailing-icon="i-lucide-arrow-right"
        >
          {{ t('home.categories.browseAll') }}
        </UButton>
      </div>

      <ul
        v-if="categoriesPending"
        class="mt-6 flex flex-wrap gap-3"
        aria-busy="true"
      >
        <li v-for="index in 4" :key="index">
          <USkeleton class="h-9 w-32 rounded-md" />
        </li>
        <li class="sr-only" role="status">{{ t('common.loading') }}</li>
      </ul>

      <ul v-else class="motion-stagger mt-6 flex flex-wrap gap-3">
        <li v-for="category in categories" :key="category.id">
          <UButton
            :to="localePath(`/categories/${category.slug}`)"
            color="neutral"
            variant="soft"
            size="lg"
            icon="i-lucide-tag"
            :trailing-icon="
              category.locale !== locale ? 'i-lucide-languages' : undefined
            "
          >
            {{ category.name }}
          </UButton>
        </li>
      </ul>
    </section>

    <section class="mt-16" aria-labelledby="home-explore-heading">
      <h2 id="home-explore-heading" class="text-2xl font-semibold">
        {{ t('home.explore.title') }}
      </h2>
      <p class="mt-2 max-w-2xl leading-7 text-muted">
        {{ t('home.explore.description') }}
      </p>

      <div class="motion-stagger mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="entry in exploreEntries"
          :key="entry.key"
          :to="localePath(entry.to)"
          class="group"
        >
          <UCard
            class="motion-card h-full transition-colors group-hover:bg-elevated/50"
          >
            <div
              class="motion-icon mb-4 w-fit rounded-lg bg-primary/10 p-3 text-primary"
            >
              <UIcon :name="entry.icon" class="block size-6" />
            </div>
            <h3 class="text-lg font-semibold">
              {{ t(`home.explore.items.${entry.key}.title`) }}
            </h3>
            <p class="mt-2 leading-7 text-muted">
              {{ t(`home.explore.items.${entry.key}.description`) }}
            </p>
            <span
              class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline"
            >
              {{ t('home.explore.open') }}
              <UIcon
                name="i-lucide-arrow-right"
                class="motion-arrow size-4 rtl:hidden"
              />
              <UIcon
                name="i-lucide-arrow-left"
                class="motion-arrow size-4 ltr:hidden"
              />
            </span>
          </UCard>
        </NuxtLink>
      </div>
    </section>
  </UContainer>
</template>

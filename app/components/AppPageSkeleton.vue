<script setup lang="ts">
type PageSkeletonVariant = 'detail' | 'form' | 'grid' | 'list' | 'dashboard'

const props = withDefaults(
  defineProps<{
    variant?: PageSkeletonVariant
    cards?: number
    showBack?: boolean
  }>(),
  {
    variant: 'detail',
    cards: 6,
    showBack: true,
  },
)

const { t } = useI18n()

const cardCount = computed(() => Math.max(1, props.cards))
</script>

<template>
  <UContainer class="py-12" aria-busy="true">
    <div v-if="showBack" class="mb-6">
      <USkeleton class="h-8 w-28 rounded-md" />
    </div>

    <div class="max-w-3xl space-y-3">
      <USkeleton class="h-4 w-24 rounded-md" />
      <USkeleton class="h-9 w-3/4 max-w-xl rounded-lg" />
      <USkeleton class="h-4 w-full rounded-md" />
      <USkeleton class="hidden h-4 w-2/3 rounded-md sm:block" />
    </div>

    <div class="mt-8">
      <template v-if="variant === 'grid'">
        <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="index in cardCount"
            :key="index"
            class="overflow-hidden rounded-lg bg-default ring ring-default"
          >
            <USkeleton class="aspect-4/3 w-full rounded-none" />
            <div class="space-y-3 p-5">
              <USkeleton class="h-5 w-2/3 rounded-md" />
              <USkeleton class="h-4 w-full rounded-md" />
              <USkeleton class="h-4 w-4/5 rounded-md" />
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'list'">
        <div class="space-y-4">
          <div
            v-for="index in cardCount"
            :key="index"
            class="rounded-lg bg-default p-5 ring ring-default"
          >
            <div class="flex items-start justify-between gap-4">
              <div class="min-w-0 flex-1 space-y-3">
                <USkeleton class="h-5 w-1/2 rounded-md" />
                <USkeleton class="h-4 w-3/4 rounded-md" />
                <USkeleton class="h-4 w-2/3 rounded-md" />
              </div>
              <USkeleton class="h-7 w-20 shrink-0 rounded-full" />
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'form'">
        <div
          class="max-w-4xl rounded-lg bg-default p-5 ring ring-default sm:p-8"
        >
          <div class="space-y-6">
            <div v-for="index in 3" :key="index" class="space-y-2">
              <USkeleton class="h-4 w-28 rounded-md" />
              <USkeleton class="h-10 w-full rounded-md" />
            </div>
            <div class="space-y-2">
              <USkeleton class="h-4 w-36 rounded-md" />
              <USkeleton class="h-36 w-full rounded-lg" />
            </div>
            <div class="flex flex-wrap gap-2">
              <USkeleton class="h-9 w-28 rounded-md" />
              <USkeleton class="h-9 w-24 rounded-md" />
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'dashboard'">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="index in 4"
            :key="index"
            class="rounded-lg bg-default p-5 ring ring-default"
          >
            <USkeleton class="h-4 w-24 rounded-md" />
            <USkeleton class="mt-4 h-8 w-20 rounded-lg" />
          </div>
        </div>
        <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="index in 6"
            :key="index"
            class="rounded-lg bg-default p-5 ring ring-default"
          >
            <USkeleton class="size-11 rounded-lg" />
            <USkeleton class="mt-4 h-5 w-2/3 rounded-md" />
            <USkeleton class="mt-2 h-4 w-full rounded-md" />
          </div>
        </div>
      </template>

      <template v-else>
        <div class="grid gap-6 lg:grid-cols-2">
          <USkeleton class="aspect-4/3 w-full rounded-xl" />
          <div class="space-y-4">
            <USkeleton class="h-4 w-24 rounded-md" />
            <USkeleton class="h-8 w-4/5 rounded-lg" />
            <USkeleton class="h-4 w-full rounded-md" />
            <USkeleton class="h-4 w-full rounded-md" />
            <USkeleton class="h-4 w-3/4 rounded-md" />
            <USkeleton class="mt-6 h-28 w-full rounded-lg" />
          </div>
        </div>
      </template>
    </div>

    <p class="sr-only" role="status">{{ t('common.loading') }}</p>
  </UContainer>
</template>

<script setup lang="ts">
import type { PublicProduct } from '#shared/types/products'

const props = defineProps<{
  product: PublicProduct
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const to = computed(() => localePath(`/products/${props.product.slug}`))

const usesFallback = computed(() => props.product.locale !== locale.value)
</script>

<template>
  <article class="h-full">
    <UCard
      :ui="{
        root: 'motion-card group relative h-full transition-colors hover:bg-elevated/50 focus-within:ring-2 focus-within:ring-primary',
        body: 'flex h-full flex-col p-0 sm:p-0',
      }"
    >
      <ProductImage
        :src="product.imageUrl"
        :alt="product.imageAlt ?? product.name"
      />

      <div class="flex flex-1 flex-col gap-2 p-4">
        <div class="flex items-start justify-between gap-2">
          <p class="text-xs font-medium tracking-wide text-muted uppercase">
            {{ product.brand }}
          </p>

          <UBadge
            v-if="usesFallback"
            color="neutral"
            variant="subtle"
            size="sm"
            icon="i-lucide-languages"
            class="shrink-0"
          >
            {{
              t('products.fallbackBadge', {
                locale: t(`locales.${product.locale}`),
              })
            }}
          </UBadge>
        </div>

        <h2 class="font-semibold text-highlighted">
          <NuxtLink
            :to="to"
            class="focus:outline-none after:absolute after:inset-0 after:content-['']"
          >
            {{ product.name }}
          </NuxtLink>
        </h2>

        <ul
          v-if="product.categories.length"
          class="flex flex-wrap gap-1.5"
          :aria-label="t('products.card.categoriesLabel')"
        >
          <li v-for="category in product.categories" :key="category.id">
            <UBadge color="neutral" variant="subtle" size="sm">
              {{ category.name }}
            </UBadge>
          </li>
        </ul>

        <p class="line-clamp-3 text-sm leading-6 text-muted">
          {{ product.shortDescription }}
        </p>
      </div>
    </UCard>
  </article>
</template>

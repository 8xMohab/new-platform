<script setup lang="ts">
import type { DocBlock, DocCalloutTone } from '~/types/docs'

defineProps<{
  blocks: DocBlock[]
}>()

function calloutColor(
  tone: DocCalloutTone | undefined,
): 'info' | 'warning' | 'success' | 'error' {
  return tone ?? 'info'
}

function calloutIcon(tone: DocCalloutTone | undefined): string {
  if (tone === 'warning') {
    return 'i-lucide-triangle-alert'
  }

  if (tone === 'success') {
    return 'i-lucide-circle-check'
  }

  if (tone === 'error') {
    return 'i-lucide-circle-alert'
  }

  return 'i-lucide-info'
}
</script>

<template>
  <div class="space-y-4">
    <template v-for="(block, blockIndex) in blocks" :key="blockIndex">
      <p
        v-if="block.type === 'paragraph'"
        class="text-sm leading-7 text-muted sm:text-base"
      >
        {{ block.text }}
      </p>

      <div v-else-if="block.type === 'list'" class="space-y-2">
        <p v-if="block.title" class="text-sm font-semibold text-highlighted">
          {{ block.title }}
        </p>
        <ul class="list-disc space-y-1.5 ps-5 text-sm leading-6 text-muted">
          <li v-for="(item, itemIndex) in block.items ?? []" :key="itemIndex">
            {{ item }}
          </li>
        </ul>
      </div>

      <div v-else-if="block.type === 'steps'" class="space-y-2">
        <p v-if="block.title" class="text-sm font-semibold text-highlighted">
          {{ block.title }}
        </p>
        <ol
          class="list-decimal space-y-2 ps-5 text-sm leading-6 text-muted marker:font-semibold marker:text-default"
        >
          <li v-for="(item, itemIndex) in block.items ?? []" :key="itemIndex">
            {{ item }}
          </li>
        </ol>
      </div>

      <div v-else-if="block.type === 'table'" class="space-y-2">
        <p v-if="block.title" class="text-sm font-semibold text-highlighted">
          {{ block.title }}
        </p>
        <div class="overflow-x-auto rounded-lg ring ring-default">
          <table class="w-full min-w-[36rem] text-start text-sm">
            <thead class="bg-elevated/70 text-xs text-muted uppercase">
              <tr>
                <th
                  v-for="(header, headerIndex) in block.headers ?? []"
                  :key="headerIndex"
                  scope="col"
                  class="px-3 py-2.5 text-start font-semibold"
                >
                  {{ header }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              <tr
                v-for="(row, rowIndex) in block.rows ?? []"
                :key="rowIndex"
                class="align-top"
              >
                <td
                  v-for="(cell, cellIndex) in row"
                  :key="cellIndex"
                  class="px-3 py-2.5 leading-6 text-muted"
                >
                  {{ cell }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <UAlert
        v-else-if="block.type === 'callout'"
        :color="calloutColor(block.tone)"
        variant="soft"
        :icon="calloutIcon(block.tone)"
        :title="block.title"
        :description="block.text"
      />

      <div v-else-if="block.type === 'code'" class="space-y-2">
        <p v-if="block.title" class="text-sm font-semibold text-highlighted">
          {{ block.title }}
        </p>
        <pre
          class="overflow-x-auto rounded-lg bg-elevated p-4 text-xs leading-6 text-default ring ring-default"
          dir="ltr"
        ><code class="font-mono">{{ block.text }}</code></pre>
      </div>
    </template>
  </div>
</template>

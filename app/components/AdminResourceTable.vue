<script setup lang="ts" generic="T">
import type { AdminResourceTableColumn } from '~/types/admin-resource'

withDefaults(
  defineProps<{
    columns: AdminResourceTableColumn<T>[]
    rows: T[]
    rowKey: (row: T) => string
    caption?: string
    loading?: boolean
    cardListClass?: string
  }>(),
  {
    caption: undefined,
    loading: false,
    cardListClass: 'grid gap-4 md:grid-cols-2 lg:hidden',
  },
)

defineSlots<{
  card: (props: { row: T }) => unknown
  [key: `cell-${string}`]: (props: { row: T }) => unknown
}>()

function alignClass(align: AdminResourceTableColumn<T>['align']): string {
  if (align === 'center') {
    return 'text-center'
  }

  if (align === 'end') {
    return 'text-end'
  }

  return 'text-start'
}

function cellText(column: AdminResourceTableColumn<T>, row: T): string {
  const value = column.accessor?.(row)

  if (value === null || value === undefined || value === '') {
    return '—'
  }

  return String(value)
}
</script>

<template>
  <div :aria-busy="loading || undefined">
    <div
      class="hidden overflow-x-auto rounded-lg bg-default ring ring-default lg:block"
      data-testid="admin-resource-table"
    >
      <table class="min-w-full divide-y divide-default text-sm">
        <caption v-if="caption" class="sr-only">
          {{
            caption
          }}
        </caption>
        <thead class="bg-elevated/50">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="whitespace-nowrap px-4 py-3 text-start text-xs font-semibold tracking-wide text-muted uppercase"
              :class="[alignClass(column.align), column.headerClass]"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          <tr
            v-for="row in rows"
            :key="rowKey(row)"
            class="transition-colors hover:bg-elevated/30"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="px-4 py-3 align-middle"
              :class="[alignClass(column.align), column.cellClass]"
            >
              <slot :name="`cell-${column.key}`" :row="row">
                <span class="text-muted">{{ cellText(column, row) }}</span>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul :class="cardListClass" data-testid="admin-resource-cards">
      <li v-for="row in rows" :key="rowKey(row)">
        <slot name="card" :row="row" />
      </li>
    </ul>
  </div>
</template>

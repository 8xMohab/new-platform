import { computed, toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import type { AdminSegmentDetail } from '#shared/types/verification-admin'
import type { AppBreadcrumbItem } from '~/types/breadcrumbs'

export function useSegmentBreadcrumbs(
  segment: Ref<AdminSegmentDetail | null | undefined>,
  currentLabel?: MaybeRefOrGetter<string>,
) {
  const { t } = useI18n()

  return computed<AppBreadcrumbItem[]>(() => {
    const value = segment.value

    if (!value) {
      return []
    }

    const items: AppBreadcrumbItem[] = [
      { label: t('navigation.items.batches'), to: '/admin/batches' },
    ]

    if (value.batch) {
      items.push({
        label: value.batch.label,
        to: `/admin/batches/${value.batch.id}`,
      })
    }

    if (value.product) {
      items.push({
        label: value.product.name,
        to: `/admin/items/${value.itemId}`,
      })
    }

    const segmentLabel = t('segments.codes.segmentLabel', {
      id: value.id.slice(0, 8),
    })

    if (currentLabel === undefined) {
      items.push({ label: segmentLabel })
    } else {
      items.push({
        label: segmentLabel,
        to: `/admin/segments/${value.id}`,
      })
      items.push({ label: toValue(currentLabel) })
    }

    return items
  })
}

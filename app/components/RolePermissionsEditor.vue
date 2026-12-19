<script setup lang="ts">
import {
  allPermissions,
  permissionDefinitions,
  type Permission,
  type PermissionResource,
} from '#shared/permissions'

const props = withDefaults(
  defineProps<{
    modelValue: Permission[]
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: Permission[]]
}>()

const { t } = useI18n()

const groups = (Object.keys(permissionDefinitions) as PermissionResource[]).map(
  (resource) => ({
    resource,
    actions: Object.keys(permissionDefinitions[resource].permissions).map(
      (action) => ({
        key: `${resource}_${action}` as Permission,
        action,
      }),
    ),
  }),
)

const selected = computed(() => new Set(props.modelValue))

function toggle(permission: Permission, checked: boolean) {
  const next = new Set(props.modelValue)

  if (checked) {
    next.add(permission)
  } else {
    next.delete(permission)
  }

  emit(
    'update:modelValue',
    allPermissions.filter((permissionKey) => next.has(permissionKey)),
  )
}
</script>

<template>
  <div class="space-y-4">
    <section
      v-for="group in groups"
      :key="group.resource"
      class="rounded-lg bg-default p-4 ring ring-default"
    >
      <h3 class="text-sm font-semibold text-highlighted">
        {{ t(`permissions.resources.${group.resource}`) }}
      </h3>

      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <UCheckbox
          v-for="action in group.actions"
          :key="action.key"
          :model-value="selected.has(action.key)"
          :disabled="disabled"
          :label="t(`permissions.actions.${group.resource}.${action.action}`)"
          @update:model-value="toggle(action.key, $event === true)"
        />
      </div>
    </section>
  </div>
</template>

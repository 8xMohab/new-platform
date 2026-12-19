<script setup lang="ts">
definePageMeta({
  requiredPermission: 'batches_create',
})

const { t, localeProperties } = useI18n()
const localePath = useLocalePath()
const getErrorMessage = useApiError()

const label = ref('')
const batchNumber = ref('')
const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const backIcon = computed(() =>
  localeProperties.value.dir === 'rtl'
    ? 'i-lucide-arrow-right'
    : 'i-lucide-arrow-left',
)

async function submit() {
  const number = Number(batchNumber.value)

  if (!label.value.trim() || !Number.isSafeInteger(number) || number <= 0) {
    errorMessage.value = t('batches.form.invalid')

    return
  }

  submitting.value = true
  errorMessage.value = null

  try {
    const batch = await $fetch('/api/admin/batches', {
      method: 'POST',
      body: { label: label.value.trim(), batchNumber: number },
    })

    await navigateTo(localePath(`/admin/batches/${batch.id}`))
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'errors.validation')
  } finally {
    submitting.value = false
  }
}

useSeoMeta({ title: () => t('batches.create.title') })
</script>

<template>
  <UContainer class="py-12">
    <UButton
      :to="localePath('/admin/batches')"
      :icon="backIcon"
      color="neutral"
      variant="link"
      class="ps-0"
    >
      {{ t('batches.actions.back') }}
    </UButton>

    <UCard class="mx-auto mt-6 max-w-xl" :ui="{ body: 'sm:p-8' }">
      <h1 class="text-2xl font-bold tracking-tight">
        {{ t('batches.create.title') }}
      </h1>
      <p class="mt-2 leading-7 text-muted">
        {{ t('batches.create.description') }}
      </p>

      <form class="mt-6 space-y-5" @submit.prevent="submit">
        <UFormField :label="t('batches.create.label')" name="label">
          <UInput
            v-model="label"
            class="w-full"
            :placeholder="t('batches.create.labelPlaceholder')"
            autofocus
          />
        </UFormField>

        <UFormField
          :label="t('batches.create.number')"
          :hint="t('batches.create.numberHint')"
          name="batchNumber"
        >
          <UInput
            v-model="batchNumber"
            type="number"
            min="1"
            step="1"
            class="w-full"
            :placeholder="t('batches.create.numberPlaceholder')"
          />
        </UFormField>

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
        />

        <div class="flex gap-3">
          <UButton type="submit" icon="i-lucide-plus" :loading="submitting">
            {{ t('batches.create.submit') }}
          </UButton>

          <UButton
            :to="localePath('/admin/batches')"
            color="neutral"
            variant="ghost"
          >
            {{ t('batches.actions.cancel') }}
          </UButton>
        </div>
      </form>
    </UCard>
  </UContainer>
</template>

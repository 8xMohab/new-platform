<script setup lang="ts">
withDefaults(
  defineProps<{
    testId?: string
    placeholder?: string
  }>(),
  {
    testId: undefined,
    placeholder: undefined,
  },
)

const model = defineModel<string>({ default: '' })
const { t, localeProperties } = useI18n()

function handleUpdate(value: unknown) {
  if (typeof value === 'string') {
    model.value = value
  }
}

const toolbarItems = computed(() => [
  [
    {
      kind: 'heading' as const,
      level: 2 as const,
      icon: 'i-lucide-heading-2',
      tooltip: { text: t('editor.heading2') },
    },
    {
      kind: 'heading' as const,
      level: 3 as const,
      icon: 'i-lucide-heading-3',
      tooltip: { text: t('editor.heading3') },
    },
  ],
  [
    {
      kind: 'mark' as const,
      mark: 'bold' as const,
      icon: 'i-lucide-bold',
      tooltip: { text: t('editor.bold') },
    },
    {
      kind: 'mark' as const,
      mark: 'italic' as const,
      icon: 'i-lucide-italic',
      tooltip: { text: t('editor.italic') },
    },
    {
      kind: 'mark' as const,
      mark: 'strike' as const,
      icon: 'i-lucide-strikethrough',
      tooltip: { text: t('editor.strike') },
    },
  ],
  [
    {
      kind: 'bulletList' as const,
      icon: 'i-lucide-list',
      tooltip: { text: t('editor.bulletList') },
    },
    {
      kind: 'orderedList' as const,
      icon: 'i-lucide-list-ordered',
      tooltip: { text: t('editor.orderedList') },
    },
    {
      kind: 'blockquote' as const,
      icon: 'i-lucide-quote',
      tooltip: { text: t('editor.blockquote') },
    },
    {
      kind: 'codeBlock' as const,
      icon: 'i-lucide-square-code',
      tooltip: { text: t('editor.codeBlock') },
    },
    {
      kind: 'horizontalRule' as const,
      icon: 'i-lucide-minus',
      tooltip: { text: t('editor.horizontalRule') },
    },
  ],
  [
    {
      kind: 'undo' as const,
      icon: 'i-lucide-undo-2',
      tooltip: { text: t('editor.undo') },
    },
    {
      kind: 'redo' as const,
      icon: 'i-lucide-redo-2',
      tooltip: { text: t('editor.redo') },
    },
  ],
])
</script>

<template>
  <div
    class="overflow-hidden rounded-lg border border-default bg-default"
    :data-testid="testId"
  >
    <UEditor
      :model-value="model"
      content-type="markdown"
      :placeholder="placeholder"
      :text-direction="localeProperties.dir"
      :ui="{ base: 'min-h-56 py-4' }"
      @update:model-value="handleUpdate"
    >
      <template #default="{ editor }">
        <div class="overflow-x-auto border-b border-default px-2 py-1.5">
          <UEditorToolbar :editor="editor" :items="toolbarItems" />
        </div>
      </template>
    </UEditor>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    modelValue: string
    length: number
    label: string
    mode?: 'numeric' | 'alphanumeric'
    split?: boolean
    autofocus?: boolean
    disabled?: boolean
  }>(),
  {
    mode: 'numeric',
    split: false,
    autofocus: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const boxRefs = ref<(HTMLElement | null)[]>([])

function setBoxRef(index: number, element: unknown): void {
  boxRefs.value[index] = element instanceof HTMLElement ? element : null
}
const focused = ref(false)
const selectionStart = ref(0)
const selectionEnd = ref(0)

const boxCount = computed(() => Math.max(1, Math.floor(props.length)))
const characters = computed(() =>
  Array.from(
    { length: boxCount.value },
    (_, index) => props.modelValue[index] ?? '',
  ),
)
const activeIndex = computed(() =>
  Math.min(Math.max(selectionStart.value, 0), boxCount.value - 1),
)
const splitSeparatorIndex = computed(() =>
  props.split && boxCount.value % 2 === 0 ? boxCount.value / 2 - 1 : -1,
)

function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (character) => {
    const code = character.charCodeAt(0)

    if (code >= 0x0660 && code <= 0x0669) {
      return String(code - 0x0660)
    }

    return String(code - 0x06f0)
  })
}

function sanitizeValue(value: string): string {
  const normalized = normalizeDigits(value)
  const candidate =
    props.mode === 'alphanumeric' ? normalized.toUpperCase() : normalized

  return candidate.replace(
    props.mode === 'alphanumeric' ? /[^0-9A-Z]/g : /\D/g,
    '',
  )
}

function updateSelection(): void {
  const input = inputRef.value

  if (!input) {
    return
  }

  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start

  selectionStart.value = start
  selectionEnd.value = end
}

function focusInput(position = props.modelValue.length): void {
  const input = inputRef.value

  if (!input || props.disabled) {
    return
  }

  const nextPosition = Math.min(Math.max(position, 0), boxCount.value)

  input.focus()
  input.setSelectionRange(nextPosition, nextPosition)
  updateSelection()
}

function handleInput(event: Event): void {
  const input = event.target as HTMLInputElement
  const caret = input.selectionStart ?? input.value.length
  const charactersBeforeCaret = sanitizeValue(
    input.value.slice(0, caret),
  ).length
  const nextValue = sanitizeValue(input.value).slice(0, boxCount.value)

  input.value = nextValue
  emit('update:modelValue', nextValue)

  const nextCaret = Math.min(charactersBeforeCaret, nextValue.length)
  input.setSelectionRange(nextCaret, nextCaret)
  updateSelection()
}

function handleFocus(): void {
  focused.value = true
  updateSelection()
}

function handleBlur(): void {
  focused.value = false
}

function handleSelectionChange(): void {
  updateSelection()
}

function nearestBoxIndex(clientX: number): number {
  let nearestIndex = 0
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const [index, box] of boxRefs.value.entries()) {
    if (!box) {
      continue
    }

    const rect = box.getBoundingClientRect()
    const distance = Math.abs(clientX - (rect.left + rect.width / 2))

    if (distance < nearestDistance) {
      nearestDistance = distance
      nearestIndex = index
    }
  }

  return nearestIndex
}

function handleFieldClick(event: MouseEvent): void {
  if (props.disabled) {
    return
  }

  const index = nearestBoxIndex(event.clientX)
  focusInput(Math.min(index, props.modelValue.length))
}

function isSelected(index: number): boolean {
  return (
    selectionEnd.value > selectionStart.value &&
    index >= selectionStart.value &&
    index < selectionEnd.value
  )
}

onMounted(() => {
  if (props.autofocus) {
    nextTick(() => focusInput(0))
  }
})

watch(
  () => props.modelValue,
  async (value) => {
    await nextTick()

    if (value.length === 0 && document.activeElement === inputRef.value) {
      inputRef.value?.setSelectionRange(0, 0)
    }

    updateSelection()
  },
)
</script>

<template>
  <div
    class="relative mt-2 flex w-full items-center gap-0.5 sm:gap-1"
    :class="{ 'opacity-60': disabled }"
    dir="ltr"
    @click="handleFieldClick"
  >
    <template v-for="(character, index) in characters" :key="index">
      <div
        :ref="(element) => setBoxRef(index, element)"
        class="flex aspect-[135/200] min-w-0 flex-1 items-center justify-center rounded-md border text-center text-lg font-semibold transition-colors sm:text-xl"
        :class="
          focused && index === activeIndex
            ? 'border-primary bg-primary/5 text-highlighted ring-2 ring-primary/20'
            : isSelected(index)
              ? 'border-primary bg-primary/10 text-highlighted'
              : character
                ? 'border-default bg-default text-highlighted'
                : 'border-default bg-elevated/40 text-muted'
        "
        aria-hidden="true"
      >
        {{ character }}
      </div>
      <span
        v-if="index < characters.length - 1"
        class="h-0.5 shrink-0 rounded-full"
        :class="
          index === splitSeparatorIndex
            ? 'w-2 bg-transparent sm:w-3'
            : 'w-1 bg-border sm:w-2'
        "
        aria-hidden="true"
      />
    </template>

    <input
      ref="inputRef"
      :value="modelValue"
      type="text"
      :inputmode="mode === 'numeric' ? 'numeric' : 'text'"
      :autocomplete="mode === 'numeric' ? 'one-time-code' : 'off'"
      :pattern="
        mode === 'numeric' ? `[0-9]{${boxCount}}` : `[0-9A-Z]{${boxCount}}`
      "
      :disabled="disabled"
      :aria-label="label"
      spellcheck="false"
      :autocapitalize="mode === 'numeric' ? 'off' : 'characters'"
      class="absolute inset-0 z-10 h-full w-full cursor-text appearance-none border-0 bg-transparent p-0 text-base text-transparent caret-transparent outline-none selection:bg-transparent"
      v-bind="$attrs"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @select="handleSelectionChange"
      @keyup="handleSelectionChange"
      @mouseup="handleSelectionChange"
    />
  </div>
</template>

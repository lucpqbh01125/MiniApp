<script setup>
import { computed } from 'vue'
import { useI18n } from '@/composables'

const model = defineModel({ type: String, required: true })

const props = defineProps({
  items: { type: Array, required: true },
  label: { type: String, default: '' },
})

const { isVi } = useI18n()
const resolvedLabel = computed(() => props.label || (isVi.value ? 'Chuyển mục' : 'Switch section'))

const activeIndex = computed(() => {
  const foundIndex = props.items.findIndex((item) => item.value === model.value)
  return foundIndex >= 0 ? foundIndex : 0
})
</script>

<template>
  <div
    class="tabs segmented"
    role="tablist"
    :aria-label="resolvedLabel"
    :style="{ '--tab-count': items.length, '--tab-index': activeIndex }"
  >
    <span class="seg-thumb" aria-hidden="true"></span>
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      role="tab"
      :aria-selected="model === item.value"
      @click="model = item.value"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.segmented {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--tab-count, 2), 1fr);
  gap: 0;
  padding: 0.2143rem;
  border-radius: 0.9286rem;
  background: var(--input-fill);
}
.seg-thumb {
  position: absolute;
  inset-block: 0.2143rem;
  inset-inline-start: 0.2143rem;
  inline-size: calc((100% - 0.4286rem) / var(--tab-count, 2));
  border-radius: 0.7143rem;
  background: var(--card-elevated);
  box-shadow: 0 0.1429rem 0.4286rem var(--c-black-a10), 0 0.0714rem 0.1429rem var(--c-black-a6);
  transform: translateX(calc(var(--tab-index, 0) * 100%));
  transition: transform .28s var(--spring);
  pointer-events: none;
}
.segmented button {
  position: relative;
  z-index: 1;
  background: transparent !important;
  box-shadow: none !important;
  transition: color .2s var(--spring);
}
</style>

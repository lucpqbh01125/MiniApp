<script setup>
import BaseIcon from './BaseIcon.vue'

defineProps({
  text: { type: String, default: '' },
  kind: { type: String, default: 'info' },
  toastKey: { type: Number, default: 0 },
})
</script>

<template>
  <div v-if="text" :key="toastKey" class="toast" :class="kind" role="status" aria-live="polite">
    <BaseIcon :name="kind === 'error' ? 'alert' : 'check'" :size="20" />
    <span>{{ text }}</span>
  </div>
</template>

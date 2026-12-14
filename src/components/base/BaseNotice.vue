<script setup>
import BaseIcon from './BaseIcon.vue'

defineProps({
  tone: {
    type: String,
    default: 'default',
    validator: (tone) => ['default', 'warn', 'info'].includes(tone),
  },
  icon: { type: String, default: 'info' },
  iconSize: { type: Number, default: 18 },
})
</script>

<template>
  <div class="note" :class="tone !== 'default' ? tone : undefined">
    <BaseIcon :name="icon" :size="iconSize" />
    <span><slot /></span>
  </div>
</template>

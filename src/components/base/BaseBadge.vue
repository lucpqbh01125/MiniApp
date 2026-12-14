<script setup>
import BaseIcon from './BaseIcon.vue'

defineProps({
  tone: {
    type: String,
    default: 'green',
    validator: (tone) => ['green', 'gold', 'blue', 'red', 'gray', 'sand'].includes(tone),
  },
  icon: { type: String, default: '' },
  iconSize: { type: Number, default: 13 },
})
</script>

<template>
  <span class="badge" :class="tone !== 'green' ? tone : undefined">
    <BaseIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
  </span>
</template>

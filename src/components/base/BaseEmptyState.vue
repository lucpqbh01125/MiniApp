<script setup>
import BaseIcon from './BaseIcon.vue'

defineProps({
  icon: { type: String, default: 'info' },
  iconSize: { type: Number, default: 36 },
  message: { type: String, default: '' },
})
</script>

<template>
  <div class="empty">
    <BaseIcon :name="icon" :size="iconSize" />
    <p v-if="message">{{ message }}</p>
    <slot />
  </div>
</template>

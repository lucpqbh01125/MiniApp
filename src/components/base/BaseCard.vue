<script setup>
defineProps({
  as: { type: String, default: 'div' },
  padded: Boolean,
})
</script>

<template>
  <component :is="as" class="card" :class="{ 'card-pad': padded }">
    <slot />
  </component>
</template>

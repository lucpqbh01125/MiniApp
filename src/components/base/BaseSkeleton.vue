<script setup>
defineProps({
  width: { type: String, default: '100%' },
  height: { type: String, default: '1.1429rem' },
  radius: { type: String, default: '0.8571rem' },
})
</script>

<template>
  <span class="sk" :style="{ inlineSize: width, blockSize: height, borderRadius: radius }" aria-hidden="true" />
</template>

<style scoped>
.sk {
  display: block;
  background: linear-gradient(
    90deg,
    var(--skeleton-base) 0%,
    var(--skeleton-shine) 45%,
    var(--skeleton-base) 90%
  );
  background-size: 220% 100%;
  animation: sk-shimmer 1.35s var(--spring) infinite;
}
@keyframes sk-shimmer {
  from { background-position: 120% 0; }
  to { background-position: -100% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .sk { animation: none; }
}
</style>

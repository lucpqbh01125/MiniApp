<script setup>
import { computed } from 'vue'
import { useI18n } from '@/composables'

const props = defineProps({
  value: { type: Number, default: 0 },
  count: { type: Number, default: null },
  small: Boolean,
})

const { isVi, t } = useI18n()
const formattedValue = computed(() =>
  isVi.value ? props.value.toFixed(1).replace('.', ',') : props.value.toFixed(1),
)
const label = computed(() =>
  props.count != null
    ? t('stars.withCount', { value: formattedValue.value, count: props.count })
    : t('stars.outOfFive', { value: formattedValue.value }),
)
</script>

<template>
  <span class="stars" :class="{ small }" role="img" :aria-label="label">
    <span class="track" aria-hidden="true">
      ★★★★★<span class="fill" :style="{ width: `${(value / 5) * 100}%` }">★★★★★</span>
    </span>
    <span class="num" aria-hidden="true">
      {{ formattedValue }}<template v-if="count != null"> ({{ count }})</template>
    </span>
  </span>
</template>

<style scoped>
.stars { display: inline-flex; align-items: center; gap: 0.4286rem; }
.track { position: relative; color: var(--c-neutral-2); letter-spacing: 0.0714rem; font-size: 1.2rem; line-height: 1; }
.fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: var(--gold); white-space: nowrap; }
.num { font-weight: 700; font-size: 1.0057rem; color: var(--ink-2); }
.small .track { font-size: 1.0286rem; }
.small .num { font-size: 0.9143rem; }
</style>

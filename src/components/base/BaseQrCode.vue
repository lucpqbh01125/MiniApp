<script setup>
// Mã QR minh họa (không quét được) sinh từ chuỗi mã – chỉ để thể hiện bố cục.
import { computed } from 'vue'
import { useI18n } from '@/composables'

const props = defineProps({
  value: { type: String, required: true },
  size: { type: Number, default: 168 },
})

const { isVi } = useI18n()

const MATRIX_SIZE = 21
const FINDERS = [
  [0, 0],
  [MATRIX_SIZE - 7, 0],
  [0, MATRIX_SIZE - 7],
]

const cells = computed(() => {
  let hash = 2166136261
  for (const character of props.value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  const out = []
  const isFinder = (col, row) => FINDERS.some(([fx, fy]) => col >= fx && col < fx + 7 && row >= fy && row < fy + 7)
  for (let row = 0; row < MATRIX_SIZE; row++) {
    for (let col = 0; col < MATRIX_SIZE; col++) {
      if (isFinder(col, row)) continue
      hash ^= hash << 13
      hash ^= hash >>> 17
      hash ^= hash << 5
      if ((hash >>> 0) % 100 < 46) out.push([col, row])
    }
  }
  return out
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    :viewBox="`-2 -2 ${MATRIX_SIZE + 4} ${MATRIX_SIZE + 4}`"
    role="img"
    :aria-label="isVi ? `Mã QR minh họa cho mã ${value}` : `Illustration QR code for ${value}`"
    class="qr"
  >
    <rect x="-2" y="-2" :width="MATRIX_SIZE + 4" :height="MATRIX_SIZE + 4" fill="#fff" />
    <g v-for="([fx, fy], i) in FINDERS" :key="i">
      <rect :x="fx" :y="fy" width="7" height="7" fill="#143d27" />
      <rect :x="fx + 1" :y="fy + 1" width="5" height="5" fill="#fff" />
      <rect :x="fx + 2" :y="fy + 2" width="3" height="3" fill="#143d27" />
    </g>
    <rect v-for="([x, y], i) in cells" :key="`c${i}`" :x="x" :y="y" width="1" height="1" fill="#143d27" />
  </svg>
</template>

<style scoped>
.qr { border-radius: 0.8571rem; border: 0.0714rem solid var(--line); }
</style>

<script setup>
// Mã QR minh họa (không quét được) sinh từ chuỗi mã – chỉ để thể hiện bố cục.
import { computed } from 'vue'

const props = defineProps({
  value: { type: String, required: true },
  size: { type: Number, default: 168 },
})

const MATRIX_SIZE = 21
const FINDERS = [
  [0, 0],
  [MATRIX_SIZE - 7, 0],
  [0, MATRIX_SIZE - 7],
]

const cells = computed(() => {
  let h = 2166136261
  for (const ch of props.value) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  const out = []
  const isFinder = (x, y) => FINDERS.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
  for (let y = 0; y < MATRIX_SIZE; y++) {
    for (let x = 0; x < MATRIX_SIZE; x++) {
      if (isFinder(x, y)) continue
      h ^= h << 13
      h ^= h >>> 17
      h ^= h << 5
      if ((h >>> 0) % 100 < 46) out.push([x, y])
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
    :aria-label="`Mã QR minh họa cho mã ${value}`"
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

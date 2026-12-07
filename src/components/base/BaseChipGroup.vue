<script setup>
import { computed } from 'vue'
import { APP_LIMITS } from '@/constants'

const model = defineModel({ type: [String, Number], required: true })

const props = defineProps({
  items: { type: Array, required: true },
  label: { type: String, required: true },
})

function itemValue(item) {
  return typeof item === 'object' ? item.value : item
}

function itemLabel(item) {
  return typeof item === 'object' ? item.label : item
}

function itemBadge(item) {
  if (!item || typeof item !== 'object') return ''
  const raw = item.badge
  if (raw === null || raw === undefined || raw === false || raw === 0 || raw === '') return ''
  if (typeof raw === 'number') {
    const maxBadge = APP_LIMITS.maxUnreadBadgeDisplay
    return raw > maxBadge ? `${maxBadge}+` : String(raw)
  }
  return String(raw)
}

function itemBadgeTone(item) {
  return typeof item === 'object' && item.badgeTone === 'muted' ? 'tone-muted' : 'tone-red'
}

const hasAnyBadge = computed(() => props.items.some((item) => Boolean(itemBadge(item))))

function selectChip(val, event) {
  model.value = val
  event?.currentTarget?.scrollIntoView?.({
    behavior: 'smooth',
    inline: 'center',
    block: 'nearest',
  })
}
</script>

<template>
  <div class="chips" :class="{ 'has-badges': hasAnyBadge }" role="group" :aria-label="label">
    <button
      v-for="item in items"
      :key="itemValue(item)"
      type="button"
      class="chip"
      :class="{ 'with-badge': Boolean(itemBadge(item)) }"
      :aria-pressed="model === itemValue(item)"
      @click="selectChip(itemValue(item), $event)"
    >
      <span>{{ itemLabel(item) }}</span>
      <span
        v-if="itemBadge(item)"
        class="chip-badge"
        :class="itemBadgeTone(item)"
        aria-hidden="true"
      >
        {{ itemBadge(item) }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.chips.has-badges {
  padding-block-start: 0.5714rem;
  gap: 0.7143rem;
}

.chip.with-badge {
  padding-inline-end: 1.0714rem;
}

.chip-badge {
  position: absolute;
  inset-block-start: -0.4286rem;
  inset-inline-end: -0.2857rem;
  min-inline-size: 1.2857rem;
  block-size: 1.2857rem;
  padding-inline: 0.3214rem;
  border-radius: 71.3571rem;
  font-size: 0.6857rem;
  font-weight: 850;
  line-height: 1;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0.1429rem solid var(--c-white);
  font-variant-numeric: tabular-nums;
  z-index: 2;
  pointer-events: none;
}

.chip-badge.tone-red {
  background: linear-gradient(145deg, var(--c-rose-3), var(--c-rose-4));
  color: var(--c-white);
  box-shadow: 0 0.1429rem 0.4286rem var(--c-rose-a40-3);
}

.chip-badge.tone-muted {
  background: var(--ink-3);
  color: var(--c-white);
  box-shadow: 0 0.1429rem 0.3571rem var(--c-black-a12);
}
</style>

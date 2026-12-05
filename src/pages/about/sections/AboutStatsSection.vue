<script setup>
import { BaseCard } from '@/components/base'
import { useI18n } from '@/composables'
import { ABOUT_CONTENT } from '@/constants'

const { t } = useI18n()
const TONES = ['st-green', 'st-amber', 'st-teal', 'st-sky']
</script>

<template>
  <section class="section stats">
    <BaseCard
      v-for="(item, idx) in ABOUT_CONTENT.stats"
      :key="item.labelKey"
      class="stat stagger-in"
      :class="TONES[idx % TONES.length]"
      :style="{ '--i': idx + 1 }"
    >
      <b>{{ item.value }}</b>
      <span>{{ t(item.labelKey) }}</span>
    </BaseCard>
  </section>
</template>

<style scoped>
.stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.7143rem; }
.stat {
  padding: 1.0714rem 0.8571rem;
  border-radius: 1.4286rem;
  display: grid;
  gap: 0.2143rem;
  text-align: center;
}
.stat b {
  font-size: 1.7714rem;
  font-weight: 850;
  line-height: 1.1;
  letter-spacing: -.03em;
  font-variant-numeric: tabular-nums;
}
.stat span { color: var(--ink-2); font-size: 0.8686rem; font-weight: 600; }
.st-green b { color: var(--green-700); }
.st-amber b { color: var(--sand-700); }
.st-teal b { color: var(--c-teal-2); }
.st-sky b { color: var(--c-sky-2); }
</style>

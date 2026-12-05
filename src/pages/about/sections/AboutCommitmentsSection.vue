<script setup>
import { BaseCard, BaseIcon, BaseSectionHeader } from '@/components/base'
import { useI18n } from '@/composables'
import { ABOUT_CONTENT } from '@/constants'

const { t } = useI18n()
const TONES = ['lg-emerald', 'lg-amber', 'lg-sky', 'lg-teal']
</script>

<template>
  <section class="section">
    <BaseSectionHeader :title="t('about.commitmentsTitle')" />
    <div class="stack">
      <BaseCard
        v-for="(item, idx) in ABOUT_CONTENT.commitments"
        :key="item.titleKey"
        as="article"
        padded
        class="value stagger-in"
        :style="{ '--i': idx }"
      >
        <span class="lg-ico" :class="TONES[idx % TONES.length]">
          <BaseIcon :name="item.icon" :size="20" />
        </span>
        <div class="grow">
          <h3>{{ t(item.titleKey) }}</h3>
          <p class="muted small">{{ t(item.descKey) }}</p>
        </div>
      </BaseCard>
    </div>
  </section>
</template>

<style scoped>
.value {
  display: flex;
  align-items: flex-start;
  gap: 0.9286rem;
  border-radius: 1.4286rem;
}
.value .grow { flex: 1; min-inline-size: 0; display: grid; gap: 0.2143rem; }
.value h3 { font-size: 1.0857rem; font-weight: 760; }
.value p { margin: 0; font-size: 0.9143rem; line-height: 1.46; }
</style>

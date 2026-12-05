<script setup>
import { BaseCard, BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { loyaltyService } from '@/services'

const { t } = useI18n()
const earnWays = loyaltyService.getEarnWays()
const groupTones = ['lg-emerald', 'lg-amber', 'lg-sky']
</script>

<template>
  <section class="panel stack">
    <BaseCard
      v-for="(group, gIdx) in earnWays"
      :key="group.groupKey"
      class="way-card stagger-in"
      :style="{ '--i': gIdx }"
    >
      <header class="w-head">
        <h2 class="g-title">{{ t(group.groupKey) }}</h2>
        <span class="g-cnt">{{ group.items.length }}</span>
      </header>

      <ul class="w-list">
        <li v-for="way in group.items" :key="way.code" class="w-item">
          <RouterLink :to="way.to" class="w-row">
            <span class="lg-ico lg-sm" :class="groupTones[gIdx % groupTones.length]">
              <BaseIcon :name="way.icon" :size="17" />
            </span>
            <span class="w-copy">
              <strong>{{ t(way.titleKey) }}</strong>
              <small>{{ t(way.rewardKey) }}</small>
            </span>
            <BaseIcon name="chevron" :size="15" class="chev" />
          </RouterLink>
        </li>
      </ul>
    </BaseCard>
    <p class="policy-note">{{ t('points.policyNote') }}</p>
  </section>
</template>

<style scoped>
.panel { margin-block-start: 0.2857rem; display: grid; gap: 0.8571rem; }
.way-card { padding: 0.9286rem 1rem 0.5rem; border-radius: 1.5rem; }
.w-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-block-end: 0.3571rem;
}
.g-title {
  margin: 0;
  font-size: 0.9829rem;
  font-weight: 820;
  letter-spacing: -.016em;
  color: var(--ink);
}
.g-cnt {
  padding: 0.1429rem 0.5rem;
  border-radius: 71.3571rem;
  background: var(--input-fill);
  color: var(--ink-3);
  font-size: 0.7314rem;
  font-weight: 760;
  font-variant-numeric: tabular-nums;
}
.w-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.w-item + .w-item {
  border-block-start: 0.0714rem solid var(--line);
}
.w-row {
  display: flex;
  align-items: center;
  gap: 0.7143rem;
  padding-block: 0.7143rem;
  text-decoration: none;
  color: inherit;
  transition: opacity .15s;
}
.w-row:active { opacity: .72; }
.w-copy {
  flex: 1;
  min-inline-size: 0;
  display: grid;
  gap: 0.1071rem;
}
.w-copy strong {
  font-size: 0.9371rem;
  font-weight: 740;
  color: var(--ink);
}
.w-copy small {
  font-size: 0.8rem;
  font-weight: 620;
  color: var(--green-700);
}
.chev { color: var(--ink-3); flex: none; }
.policy-note {
  margin: 0;
  padding-inline: 0.2857rem;
  font-size: 0.8rem;
  color: var(--ink-3);
  line-height: 1.48;
}
</style>

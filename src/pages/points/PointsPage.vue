<script setup>
import { computed, ref } from 'vue'
import { BaseIcon, BaseTabs } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LOYALTY_RULES, POINTS_TABS, ROUTE_PATHS } from '@/constants'
import { completedMissionsCount, memberState, pendingPoints } from '@/stores'
import PointsBalanceSection from './sections/PointsBalanceSection.vue'
import PointsEarnWaysSection from './sections/PointsEarnWaysSection.vue'
import PointsHistorySection from './sections/PointsHistorySection.vue'
import PointsTierSection from './sections/PointsTierSection.vue'

const { isVi, t } = useI18n()
const { fmtNumber } = useFormat()
const tab = ref(POINTS_TABS.HISTORY)
const pendingOpen = ref(false)

const tabs = computed(() => [
  { value: POINTS_TABS.HISTORY, label: t('points.tabHistory') },
  { value: POINTS_TABS.WAYS, label: t('points.tabWays') },
])
</script>

<template>
  <div class="page pts-page">
    <PointsBalanceSection />

    <!-- iOS 26 Bento Earn Shortcuts -->
    <div class="pts-quick stagger-in" style="--i: 1">
      <RouterLink :to="ROUTE_PATHS.MISSIONS" class="pq-card pq-indigo">
        <div class="pq-top">
          <span class="pq-ico ico-indigo"><BaseIcon name="sparkle" :size="16" /></span>
          <span class="pq-pill pill-indigo">+{{ LOYALTY_RULES.dailyCheckinPoints }}{{ isVi ? 'đ/ngày' : ' pts/day' }}</span>
        </div>
        <div class="pq-copy">
          <strong>{{ isVi ? 'Nhiệm vụ ngày' : 'Daily Missions' }}</strong>
          <span>{{ completedMissionsCount }}/{{ memberState.missions.length }} {{ isVi ? 'hoàn thành' : 'done' }}</span>
        </div>
      </RouterLink>

      <RouterLink :to="ROUTE_PATHS.NEWS" class="pq-card pq-emerald">
        <div class="pq-top">
          <span class="pq-ico ico-emerald"><BaseIcon name="book" :size="16" /></span>
          <span class="pq-pill pill-emerald">+{{ LOYALTY_RULES.newsReadRewardPoints }}{{ isVi ? 'đ/bài' : ' pts/read' }}</span>
        </div>
        <div class="pq-copy">
          <strong>{{ isVi ? `Đọc tin ${LOYALTY_RULES.newsReadDurationSeconds}s` : `Read ${LOYALTY_RULES.newsReadDurationSeconds}s` }}</strong>
          <span>{{ isVi ? `Mở bài đủ ${LOYALTY_RULES.newsReadDurationSeconds} giây` : `Read for ${LOYALTY_RULES.newsReadDurationSeconds} sec` }}</span>
        </div>
      </RouterLink>
    </div>

    <!-- Sleek iOS 26 Expandable Pending Points Disclosure Pill -->
    <div v-if="pendingPoints > 0" class="pend-card stagger-in" :class="{ open: pendingOpen }" style="--i: 2">
      <button
        type="button"
        class="pend-trigger"
        :aria-expanded="pendingOpen"
        @click="pendingOpen = !pendingOpen"
      >
        <span class="pend-ico"><BaseIcon name="clock" :size="14" /></span>
        <span class="pend-summary">
          <strong>{{ fmtNumber(pendingPoints) }} {{ isVi ? 'điểm đang chờ duyệt' : 'pending points' }}</strong>
        </span>
        <span class="pend-more">
          {{ pendingOpen ? (isVi ? 'Thu gọn' : 'Less') : (isVi ? 'Chi tiết' : 'Info') }}
          <BaseIcon name="chevron" :size="12" class="pend-chev" />
        </span>
      </button>
      <p v-if="pendingOpen" class="pend-body">
        <strong>{{ t('points.pendingNoticeStrong') }}</strong>{{ t('points.pendingNoticeBody') }}
      </p>
    </div>

    <PointsTierSection />
    <BaseTabs v-model="tab" :items="tabs" :label="t('points.tabsAria')" class="pts-tabs" />
    <PointsHistorySection v-show="tab === POINTS_TABS.HISTORY" />
    <PointsEarnWaysSection v-show="tab === POINTS_TABS.WAYS" />
  </div>
</template>

<style scoped>
.pts-page {
  display: flex;
  flex-direction: column;
  gap: 0.9286rem;
  min-inline-size: 0;
  max-inline-size: 100%;
}
.pts-page > * {
  min-inline-size: 0;
  max-inline-size: 100%;
}
.pts-page :deep(.section) {
  margin-block-start: 0;
}

/* ---------- iOS 26 Bento Earn Shortcuts ---------- */
.pts-quick {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7143rem;
}
.pq-card {
  position: relative;
  display: grid;
  gap: 0.6429rem;
  padding: 0.8571rem 0.9286rem;
  border-radius: 1.4286rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm), var(--neu-inset);
  text-decoration: none;
  color: inherit;
  min-inline-size: 0;
  transition: transform .16s var(--spring-bounce), border-color .2s;
}
.pq-card:active { transform: scale(.96); }
.pq-indigo {
  background: linear-gradient(155deg, var(--c-white) 0%, var(--c-indigo-3) 100%);
  border-color: var(--c-indigo-a18-2);
}
.pq-emerald {
  background: linear-gradient(155deg, var(--c-white) 0%, var(--c-emerald-5) 100%);
  border-color: var(--c-emerald-a16-12);
}

.pq-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4286rem;
}
.pq-ico {
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  border-radius: 0.7857rem;
  display: grid;
  place-items: center;
  flex: none;
}
.ico-indigo {
  background: var(--c-white);
  color: var(--c-indigo-5);
  box-shadow: 0 0.2143rem 0.6429rem var(--c-indigo-a18-2);
}
.ico-emerald {
  background: var(--c-white);
  color: var(--green-700);
  box-shadow: 0 0.2143rem 0.6429rem var(--c-emerald-a16-12);
}
.pq-pill {
  padding: 0.1786rem 0.5rem;
  border-radius: 71.3571rem;
  font-size: 0.7086rem;
  font-weight: 800;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.pill-indigo {
  background: var(--c-indigo-a18-2);
  color: var(--c-indigo-4);
}
.pill-emerald {
  background: var(--c-emerald-4);
  color: var(--c-forest-1);
}

.pq-copy {
  min-inline-size: 0;
  display: grid;
  gap: 0.1429rem;
}
.pq-copy strong {
  font-size: 0.96rem;
  font-weight: 820;
  letter-spacing: -.015em;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pq-copy span {
  font-size: 0.7771rem;
  color: var(--ink-3);
  font-weight: 640;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- Sleek Expandable Pending Disclosure Pill ---------- */
.pend-card {
  border-radius: 1.2143rem;
  background: linear-gradient(145deg, var(--c-gold-9) 0%, var(--c-gold-1) 100%);
  border: 0.0714rem solid var(--c-amber-a22-1);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.pend-trigger {
  inline-size: 100%;
  display: flex;
  align-items: center;
  gap: 0.5714rem;
  padding: 0.6429rem 0.8571rem;
  border: 0;
  background: transparent;
  color: var(--ink);
  text-align: start;
  cursor: pointer;
}
.pend-ico {
  inline-size: 1.8571rem;
  block-size: 1.8571rem;
  border-radius: 0.6429rem;
  background: var(--c-gold-2);
  color: var(--c-amber-2);
  display: grid;
  place-items: center;
  flex: none;
}
.pend-summary {
  flex: 1;
  min-inline-size: 0;
  font-size: 0.8686rem;
  color: var(--c-amber-4);
}
.pend-summary strong { font-weight: 780; }
.pend-more {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.2143rem;
  padding: 0.2143rem 0.5714rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a85);
  color: var(--c-amber-2);
  font-size: 0.7314rem;
  font-weight: 760;
}
.pend-chev {
  transform: rotate(90deg);
  transition: transform .2s var(--spring);
}
.pend-card.open .pend-chev {
  transform: rotate(-90deg);
}
.pend-body {
  margin: 0;
  padding: 0 0.9286rem 0.7857rem;
  font-size: 0.8229rem;
  line-height: 1.48;
  color: var(--c-amber-7);
}
</style>

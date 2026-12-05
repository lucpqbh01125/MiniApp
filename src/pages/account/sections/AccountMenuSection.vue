<script setup>
import { computed } from 'vue'
import { BaseCard, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { ROUTE_PATHS, VOUCHER_STATUS } from '@/constants'
import { availablePoints, completedMissionsCount, memberState, pendingPoints } from '@/stores'

const { t } = useI18n()
const { fmtNumber } = useFormat()

const menuGroups = computed(() => [
  {
    title: t('account.groupBenefits'),
    items: [
      { to: ROUTE_PATHS.MISSIONS, icon: 'sparkle', tone: 'lg-violet', label: t('drawer.missions'), sub: t('account.missionsSub', { done: completedMissionsCount.value, total: memberState.missions.length }) },
      { to: ROUTE_PATHS.POINTS, icon: 'coin', tone: 'lg-emerald', label: t('drawer.points'), sub: t('account.pointsSub', { avail: fmtNumber(availablePoints.value), pend: fmtNumber(pendingPoints.value) }) },
      { to: ROUTE_PATHS.VOUCHERS, icon: 'gift', tone: 'lg-amber', label: t('drawer.vouchers'), sub: t('account.vouchersSub', { count: memberState.myVouchers.filter((v) => v.status === VOUCHER_STATUS.AVAILABLE).length }) },
      { to: ROUTE_PATHS.REFERRAL, icon: 'users', tone: 'lg-indigo', label: t('drawer.referral'), sub: t('account.referralSub', { code: memberState.referral.code }) },
    ],
  },
  {
    title: t('account.groupGarden'),
    items: [
      { to: ROUTE_PATHS.FARM, icon: 'sprout', tone: 'lg-teal', label: t('drawer.farm'), sub: `${memberState.farm.crop} · ${memberState.farm.area} ha · ${memberState.farm.province}` },
      { to: ROUTE_PATHS.CROP_REPORT, icon: 'camera', tone: 'lg-rose', label: t('drawer.cropReport'), sub: t('account.cropReportSub') },
      { to: ROUTE_PATHS.REVIEWS, icon: 'star', tone: 'lg-gold', label: t('drawer.reviews'), sub: t('account.reviewsSub', { count: memberState.reviews.filter((r) => r.mine).length }) },
      { to: ROUTE_PATHS.EVENTS, icon: 'calendar', tone: 'lg-sky', label: t('drawer.events'), sub: t('account.eventsSub', { count: Object.keys(memberState.registrations).length }) },
    ],
  },
  {
    title: t('account.groupSupport'),
    items: [
      { to: ROUTE_PATHS.ABOUT, icon: 'store', tone: 'lg-slate', label: t('drawer.about'), sub: t('account.storeInfoSub') },
      { to: ROUTE_PATHS.NEWS, icon: 'book', tone: 'lg-emerald', label: t('drawer.news'), sub: t('account.newsSub') },
    ],
  },
])
</script>

<template>
  <section class="stack section">
    <BaseCard
      v-for="(group, gIdx) in menuGroups"
      :key="group.title"
      padded
      class="stagger-in"
      :style="{ '--i': gIdx + 1 }"
    >
      <h2 class="g-title">{{ group.title }}</h2>
      <ul class="list">
        <li v-for="item in group.items" :key="item.to">
          <RouterLink :to="item.to" class="list-row menu-row">
            <span class="lg-ico lg-sm" :class="item.tone">
              <BaseIcon :name="item.icon" :size="18" />
            </span>
            <span class="grow">
              <strong>{{ item.label }}</strong>
              <small>{{ item.sub }}</small>
            </span>
            <BaseIcon name="chevron" :size="15" class="chev" />
          </RouterLink>
        </li>
      </ul>
    </BaseCard>
  </section>
</template>

<style scoped>
.g-title {
  font-size: 0.8457rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--ink-3);
  margin-block-end: 0.4286rem;
}
.list { list-style: none; margin: 0.2857rem 0 0; padding: 0; }
.menu-row:hover .lg-ico { transform: scale(1.06); }
.chev { color: var(--ink-3); flex: none; }
</style>

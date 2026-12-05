<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { ROUTE_PATHS, VOUCHER_STATUS } from '@/constants'
import { memberState } from '@/stores'

const { t } = useI18n()
const activeVouchers = computed(
  () => memberState.myVouchers.filter((v) => v.status === VOUCHER_STATUS.AVAILABLE).length,
)
</script>

<template>
  <section class="section bento">
    <RouterLink :to="`${ROUTE_PATHS.NEWS}/chuong-trinh-mua-mua`" class="bento-main">
      <span class="b-tag"><BaseIcon name="sparkle" :size="12" /> {{ t('home.promoBadge') }}</span>
      <h2>{{ t('home.promoTitle') }}</h2>
      <p>{{ t('home.promoDesc') }}</p>
      <span class="b-link">{{ t('home.viewDetail') }} <BaseIcon name="chevron" :size="14" /></span>
    </RouterLink>

    <RouterLink :to="ROUTE_PATHS.VOUCHERS" class="bento-side">
      <span class="lg-ico lg-sm lg-emerald"><BaseIcon name="ticket" :size="19" /></span>
      <b>{{ activeVouchers }}</b>
      <span class="b-sub">{{ t('quick.vouchers') }}</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.bento {
  display: grid;
  grid-template-columns: 1fr 7.4286rem;
  gap: 0.7143rem;
}
.bento-main, .bento-side {
  border-radius: 1.4286rem;
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm), var(--neu-inset);
  text-decoration: none;
  color: var(--ink);
  transition: transform .16s var(--spring-bounce);
}
.bento-main:active, .bento-side:active { transform: scale(.97); }
.bento-main {
  padding: 1rem;
  display: grid;
  gap: 0.3571rem;
  background: linear-gradient(135deg, var(--card) 0%, var(--sand) 100%);
}
.b-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  justify-self: start;
  font-size: 0.7314rem;
  font-weight: 750;
  padding: 0.2143rem 0.5714rem;
  border-radius: 71.3571rem;
  background: var(--sand);
  color: var(--sand-700);
}
.bento-main h2 { font-size: 1.0514rem; font-weight: 750; line-height: 1.28; }
.bento-main p {
  margin: 0;
  font-size: 0.8457rem;
  color: var(--ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.b-link { display: inline-flex; align-items: center; gap: 0.1429rem; font-size: 0.8686rem; font-weight: 700; color: var(--green-600); margin-block-start: 0.1429rem; }

.bento-side {
  padding: 1rem 0.7143rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2857rem;
  text-align: center;
  background: linear-gradient(150deg, var(--green-50) 0%, var(--card) 100%);
}
.bento-side b { font-size: 1.6571rem; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; color: var(--green-700); }
.b-sub { font-size: 0.8rem; font-weight: 650; color: var(--ink-2); }
</style>

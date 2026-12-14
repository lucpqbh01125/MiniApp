<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  BaseButton,
  BaseDialog,
  BaseIcon,
  BaseQrCode,
  BaseTabs,
} from '@/components/base'
import { useAsyncAction, useCountUp, useFormat, useI18n, useMemberFacade, useToast } from '@/composables'
import { ROUTE_PATHS, UI_TIMING, VOUCHER_TABS } from '@/constants'
import { loyaltyService } from '@/services'
import { createIdempotencyKey } from '@/utils'
import VouchersRedeemSection from './sections/VouchersRedeemSection.vue'
import VouchersWalletSection from './sections/VouchersWalletSection.vue'

const { t } = useI18n()
const { fmtNumber } = useFormat()
const { activeVouchersCount, availablePoints, myVouchers } = useMemberFacade()
const { notify } = useToast()

const tab = ref(VOUCHER_TABS.REDEEM)
const selectedReward = ref(null)
const activeVoucher = ref(null)
let idempotencyKey = ''
let isUnmounted = false

onBeforeUnmount(() => {
  isUnmounted = true
})

const rewards = loyaltyService.getRewards()
const animPoints = useCountUp(() => availablePoints.value, UI_TIMING.countUpDefaultDurationMs)

const tabs = computed(() => [
  { value: VOUCHER_TABS.REDEEM, label: t('vouchers.tabRedeem') },
  { value: VOUCHER_TABS.MINE, label: t('vouchers.tabWallet', { count: activeVouchersCount.value }) },
])

function openConfirm(reward) {
  if (redeeming.value) return
  selectedReward.value = reward
  idempotencyKey = createIdempotencyKey('redeem')
}

function closeConfirm() {
  if (redeeming.value) return
  selectedReward.value = null
}

const { loading: redeeming, execute: confirmRedeem } = useAsyncAction(async () => {
  const targetReward = selectedReward.value
  const requestKey = idempotencyKey
  if (!targetReward) return
  try {
    const res = await loyaltyService.redeemReward(targetReward, requestKey)
    if (res?.ok) {
      notify(t('vouchers.redeemSuccess', { code: res.data.code }))
      if (isUnmounted) return
      if (selectedReward.value?.id === targetReward.id) {
        selectedReward.value = null
      }
      tab.value = VOUCHER_TABS.MINE
    } else {
      notify(res?.error?.message || t('common.errorLabel'), 'error')
    }
  } catch {
    notify(t('common.errorLabel'), 'error')
  }
})
</script>

<template>
  <div class="page">
    <!-- Apple Wallet Rewards Hero Pass -->
    <section class="v-hero stagger-in" style="--i: 0">
      <div class="v-aurora" aria-hidden="true"></div>
      <div class="v-top">
        <div>
          <p class="v-eyebrow">{{ t('vouchers.eyebrow') }}</p>
          <h1>{{ t('vouchers.title') }}</h1>
        </div>
        <RouterLink :to="ROUTE_PATHS.POINTS" class="v-pts-pill">
          <BaseIcon name="coin" :size="15" />
          <span>{{ fmtNumber(animPoints) }}</span>
          <BaseIcon name="chevron" :size="13" />
        </RouterLink>
      </div>

      <div class="v-stats">
        <div class="vs-box">
          <small>{{ t('points.availableLabel') }}</small>
          <b>{{ fmtNumber(animPoints) }} <span>{{ t('common.pointsUnit') }}</span></b>
        </div>
        <div class="vs-box">
          <small>{{ t('vouchers.statusAvailable') }}</small>
          <b>{{ activeVouchersCount }} <span>voucher</span></b>
        </div>
      </div>
    </section>

    <BaseTabs v-model="tab" :items="tabs" :label="t('vouchers.title')" class="section" />

    <VouchersRedeemSection v-show="tab === VOUCHER_TABS.REDEEM" :rewards="rewards" @select="openConfirm" />
    <VouchersWalletSection
      v-show="tab === VOUCHER_TABS.MINE"
      :vouchers="myVouchers"
      @show-code="(voucher) => (activeVoucher = voucher)"
    />

    <BaseDialog
      :open="Boolean(selectedReward)"
      :title="t('vouchers.confirmTitle')"
      :persistent="redeeming"
      @close="closeConfirm"
    >
      <template v-if="selectedReward">
        <p>{{ t('vouchers.confirmQuestion', { title: selectedReward.title, points: fmtNumber(selectedReward.points) }) }}</p>
        <ul class="small sum">
          <li>{{ t('vouchers.confirmCurrent', { points: fmtNumber(availablePoints) }) }}</li>
          <li>{{ t('vouchers.confirmAfter', { points: fmtNumber(Math.max(0, availablePoints - selectedReward.points)) }) }}</li>
          <li>{{ t('vouchers.confirmRule') }}</li>
        </ul>
      </template>
      <template #actions>
        <BaseButton variant="ghost" :disabled="redeeming" @click="closeConfirm">{{ t('common.back') }}</BaseButton>
        <BaseButton :loading="redeeming" @click="confirmRedeem()">
          {{ redeeming ? t('vouchers.processing') : t('vouchers.confirmBtn') }}
        </BaseButton>
      </template>
    </BaseDialog>

    <BaseDialog :open="Boolean(activeVoucher)" :title="t('vouchers.qrTitle')" @close="activeVoucher = null">
      <div v-if="activeVoucher" class="qr-wrap">
        <BaseQrCode :value="activeVoucher.code" :size="190" />
        <p class="code">{{ activeVoucher.code }}</p>
        <p class="muted small">{{ t('vouchers.qrNote') }}</p>
      </div>
    </BaseDialog>
  </div>
</template>

<style scoped>
.v-hero {
  position: relative;
  overflow: hidden;
  border-radius: 1.8571rem;
  padding: 1.2857rem;
  color: var(--c-white);
  background: var(--banner-brand-bg);
  border: var(--banner-brand-border);
  box-shadow: var(--banner-brand-shadow);
  display: grid;
  gap: 1rem;
}
.v-aurora {
  position: absolute;
  inline-size: 14.2857rem;
  block-size: 14.2857rem;
  inset-inline-end: -3.5714rem;
  inset-block-start: -4.2857rem;
  border-radius: 50%;
  background: radial-gradient(circle, var(--c-amber-a32-11), transparent 68%);
  filter: blur(0.5714rem);
  pointer-events: none;
}
.v-top {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.7143rem;
}
.v-eyebrow {
  margin: 0 0 0.2143rem;
  font-size: 0.7543rem;
  font-weight: 750;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--leaf);
}
.v-hero h1 { font-size: 1.6914rem; font-weight: 850; color: var(--c-white); line-height: 1.15; }

.v-pts-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.4286rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a14);
  border: 0.0714rem solid var(--c-white-a22);
  backdrop-filter: blur(0.7143rem);
  color: var(--c-gold-3);
  font-size: 0.9143rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  text-decoration: none;
  flex: none;
}
.v-stats {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.vs-box {
  min-inline-size: 0;
  padding: 0.7143rem 0.8571rem;
  border-radius: 1.0714rem;
  background: var(--c-white-a10);
  border: 0.0714rem solid var(--c-white-a14);
  backdrop-filter: blur(0.7143rem);
}
.vs-box small { display: block; font-size: 0.7771rem; color: var(--c-white-a72); font-weight: 600; }
.vs-box b { display: block; margin-block-start: 0.1429rem; font-size: 1.28rem; font-weight: 850; font-variant-numeric: tabular-nums; }
.vs-box b span { font-size: 0.8457rem; font-weight: 600; opacity: .82; }

.sum { padding-inline-start: 1.2857rem; color: var(--ink-2); }
.qr-wrap { display: grid; justify-items: center; gap: 0.5714rem; text-align: center; }
.code { font-family: ui-monospace, Consolas, monospace; font-size: 1.3143rem; font-weight: 800; letter-spacing: .06em; margin: 0; }
</style>

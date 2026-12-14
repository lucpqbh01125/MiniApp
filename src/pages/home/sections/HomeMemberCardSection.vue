<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BaseIcon } from '@/components/base'
import { useFormat, useI18n, useToast } from '@/composables'
import { LOYALTY_RULES, ROUTE_PATHS } from '@/constants'
import { missionService } from '@/services'
import {
  activeVouchersCount,
  availablePoints,
  completedMissionsCount,
  currentTier,
  memberState,
  nextTier,
  pendingPoints,
} from '@/stores'
import { calcTierProgressPercent, todayIso } from '@/utils'

const router = useRouter()
const { isVi, t } = useI18n()
const { fmtCurrency, fmtNumber } = useFormat()
const { notify } = useToast()

const progress = computed(() => calcTierProgressPercent(memberState.user.qualifyingSpend))
const ringCircumference = 2 * Math.PI * 22
const ringOffset = computed(() => ringCircumference * (1 - progress.value / 100))
const multLabel = computed(() => currentTier.value.multiplier || '×1,0')
const checkedInToday = computed(() => {
  const today = todayIso()
  return (
    memberState.dailyCheckinDate === today ||
    (Array.isArray(memberState.checkinDates) && memberState.checkinDates.includes(today))
  )
})
const missionsTotal = computed(() => (Array.isArray(memberState.missions) ? memberState.missions.length : 0))
const remainingSpendText = computed(() => {
  if (!nextTier.value) return isVi.value ? 'Đạt hạng cao nhất' : 'Top tier unlocked'
  const diff = Math.max(0, nextTier.value.min - (Number(memberState.user.qualifyingSpend) || 0))
  return isVi.value
    ? `Thêm ${fmtCurrency(diff)} lên ${t(nextTier.value.nameKey)}`
    : `${fmtCurrency(diff)} to ${t(nextTier.value.nameKey)}`
})

function goTo(path) {
  router.push(path)
}

function onQuickCheckin() {
  if (checkedInToday.value) {
    router.push(ROUTE_PATHS.MISSIONS)
    return
  }
  const res = missionService.dailyCheckin()
  if (res.ok) {
    notify(t('missions.checkinSuccess', { pts: res.points }))
  }
}
</script>

<template>
  <section
    class="wallet-pass"
    role="region"
    tabindex="0"
    :aria-label="t('routes.points')"
    @click="goTo(ROUTE_PATHS.POINTS)"
    @keydown.enter.self="goTo(ROUTE_PATHS.POINTS)"
    @keydown.space.self.prevent="goTo(ROUTE_PATHS.POINTS)"
  >
    <span class="wp-orb wp-orb-a" aria-hidden="true"></span>
    <span class="wp-orb wp-orb-b" aria-hidden="true"></span>

    <div class="wp-main">
      <div class="pass-left">
        <div class="tier-chip-row">
          <span class="tier-pill">
            <BaseIcon name="crown" :size="11" />
            {{ t(currentTier.nameKey) }} · {{ multLabel }}
          </span>
          <span v-if="pendingPoints" class="pend-pill">
            <BaseIcon name="clock" :size="11" /> +{{ fmtNumber(pendingPoints) }} {{ t('common.pendingTag') }}
          </span>
        </div>

        <p class="m-points">{{ fmtNumber(availablePoints) }} <span>{{ t('common.pointsUnit') }}</span></p>
        <p class="m-sub">
          <BaseIcon name="sparkle" :size="12" />
          {{ remainingSpendText }}
        </p>
      </div>

      <div class="pass-right">
        <div class="ring-wrap" :aria-label="`${progress}%`">
          <svg class="ring-svg" viewBox="0 0 56 56" aria-hidden="true">
            <circle cx="28" cy="28" r="22" class="ring-track" />
            <circle
              cx="28"
              cy="28"
              r="22"
              class="ring-arc"
              :stroke-dasharray="ringCircumference"
              :stroke-dashoffset="ringOffset"
            />
          </svg>
          <span class="ring-val">{{ progress }}%</span>
        </div>
        <span class="m-cta">{{ t('home.viewHistory') }} <BaseIcon name="chevron" :size="12" /></span>
      </div>
    </div>

    <!-- Rich Bottom Glass Action Strip (always balanced, zero empty space) -->
    <div class="wp-strip">
      <button type="button" class="wp-mini-btn" @click.stop="goTo(ROUTE_PATHS.MISSIONS)">
        <BaseIcon name="sparkle" :size="13" />
        <span>{{ isVi ? 'Nhiệm vụ' : 'Missions' }} {{ completedMissionsCount }}/{{ missionsTotal }}</span>
      </button>

      <button type="button" class="wp-mini-btn" @click.stop="goTo(ROUTE_PATHS.VOUCHERS)">
        <BaseIcon name="gift" :size="13" />
        <span>{{ isVi ? 'Ưu đãi' : 'Vouchers' }} ({{ activeVouchersCount }})</span>
      </button>

      <button
        type="button"
        class="wp-mini-btn"
        :class="checkedInToday ? 'done-ci' : 'highlight'"
        @click.stop="onQuickCheckin"
      >
        <BaseIcon :name="checkedInToday ? 'check' : 'coin'" :size="13" />
        <span>
          {{
            checkedInToday
              ? (isVi ? 'Đã điểm danh hôm nay' : 'Checked in today')
              : (isVi ? `Điểm danh +${LOYALTY_RULES.dailyCheckinPoints}đ` : `Check-in +${LOYALTY_RULES.dailyCheckinPoints}`)
          }}
        </span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.wallet-pass {
  margin-block-start: -1.8571rem;
  position: relative;
  margin-inline: 0.7143rem;
  padding: 1rem 1.0714rem 0.8571rem;
  border-radius: 1.7143rem;
  display: grid;
  gap: 0.7857rem;
  color: var(--c-white);
  overflow: hidden;
  cursor: pointer;
  border: var(--banner-brand-border);
  background:
    radial-gradient(90% 120% at 100% 0%, var(--c-gold-a30-8), transparent 56%),
    radial-gradient(80% 120% at 0% 100%, var(--c-emerald-a34-20), transparent 54%),
    linear-gradient(138deg, var(--c-forest-6) 0%, var(--c-forest-7) 50%, var(--c-emerald-10) 100%);
  box-shadow: 0 1.1429rem 2.4286rem -0.4286rem var(--c-forest-a44-23), inset 0 0.0714rem 0 var(--c-white-a30);
  transition: transform .18s var(--spring-bounce);
}
.wallet-pass:active { transform: scale(.985); }

.wp-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(1.5714rem);
  pointer-events: none;
}
.wp-orb-a { inline-size: 7.8571rem; block-size: 7.8571rem; inset-inline-end: -1.7857rem; inset-block-start: -2.5rem; background: var(--c-gold-a28-9); }
.wp-orb-b { inline-size: 6.4286rem; block-size: 6.4286rem; inset-inline-start: -1.7857rem; inset-block-end: -1.7857rem; background: var(--c-sky-a28-7); }

.wp-main {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
}
.pass-left {
  min-inline-size: 0;
  display: grid;
  gap: 0.2857rem;
}
.tier-chip-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4286rem;
}
.tier-pill,
.pend-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.2143rem 0.6429rem;
  border-radius: 71.3571rem;
  font-size: 0.7543rem;
  font-weight: 760;
}
.tier-pill {
  background: var(--c-white-a18);
  border: 0.0714rem solid var(--c-white-a24);
  color: var(--c-white);
}
.pend-pill {
  background: var(--c-gold-a22-10);
  border: 0.0714rem solid var(--c-gold-a38-11);
  color: var(--c-gold-4);
}

.m-points {
  margin: 0;
  font-size: clamp(1.78rem, 6vw, var(--fs-hero));
  font-weight: 850;
  letter-spacing: -.035em;
  font-variant-numeric: tabular-nums;
  line-height: 1.08;
}
.m-points span { font-size: var(--fs-body); font-weight: 650; opacity: .9; }
.m-sub {
  margin: 0;
  font-size: var(--fs-xs);
  font-weight: 620;
  color: var(--c-white-a88);
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
}

.pass-right { display: grid; justify-items: center; gap: 0.2143rem; flex: none; }
.ring-wrap { position: relative; inline-size: 4rem; block-size: 4rem; flex: none; }
.ring-svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  transform: rotate(-90deg);
}
.ring-track {
  fill: none;
  stroke: var(--c-white-a18);
  stroke-width: 4.5;
}
.ring-arc {
  fill: none;
  stroke: var(--c-gold-4);
  stroke-width: 4.5;
  stroke-linecap: round;
}
.ring-val {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7857rem;
  font-weight: 820;
  line-height: 1;
  text-align: center;
  color: var(--c-white);
  font-variant-numeric: tabular-nums;
}
.m-cta { display: inline-flex; align-items: center; gap: 0.0714rem; font-weight: 720; font-size: 0.8rem; color: var(--c-emerald-4); white-space: nowrap; }

/* Bottom Glass Action Strip */
.wp-strip {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
  padding-block-start: 0.6429rem;
  border-block-start: 0.0714rem solid var(--c-white-a18);
}
.wp-mini-btn {
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.2857rem;
  min-inline-size: 0;
  min-block-size: 2.1429rem;
  padding: 0.2857rem 0.6429rem;
  border-radius: 0.8571rem;
  border: 0.0714rem solid var(--c-white-a22);
  background: var(--c-white-a14);
  backdrop-filter: blur(0.5714rem);
  color: var(--c-white);
  font-size: 0.7886rem;
  font-weight: 740;
  white-space: nowrap;
  cursor: pointer;
  transition: transform .14s var(--spring-bounce), background .15s;
}
.wp-mini-btn:active { transform: scale(.94); }
.wp-mini-btn.highlight {
  background: linear-gradient(135deg, var(--c-gold-4), var(--c-gold-5));
  border-color: transparent;
  color: var(--c-amber-4);
  font-weight: 820;
}
.wp-mini-btn.done-ci {
  background: var(--c-emerald-a28-19);
  border-color: var(--c-emerald-a45-11);
  color: var(--c-emerald-5);
  font-weight: 760;
}

@media (max-width: 22.499rem) {
  .wallet-pass {
    margin-inline: 0.4286rem;
    padding: 0.8571rem 0.8571rem 0.7857rem;
  }
  .ring-wrap {
    inline-size: 3.7143rem;
    block-size: 3.7143rem;
  }
  .ring-val {
    font-size: 0.7429rem;
  }
  .wp-mini-btn {
    padding: 0.2857rem 0.5rem;
    font-size: 0.7429rem;
  }
}
</style>

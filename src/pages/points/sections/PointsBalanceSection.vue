<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BaseButton, BaseIcon } from '@/components/base'
import { useCountUp, useFormat, useI18n } from '@/composables'
import { LEDGER_TYPES, ROUTE_PATHS, UI_TIMING } from '@/constants'
import {
  availablePoints,
  currentTier,
  earnedPoints,
  memberState,
  nextTier,
  pendingPoints,
} from '@/stores'
import { calcTierProgressPercent } from '@/utils'

const { isVi, t } = useI18n()
const { fmtNumber } = useFormat()

const safeLedger = computed(() => (Array.isArray(memberState.ledger) ? memberState.ledger : []))

const usedTotal = computed(() =>
  -safeLedger.value
    .filter((entry) => entry.type === LEDGER_TYPES.REDEEM)
    .reduce((sum, entry) => sum + entry.points, 0),
)

const animAvailable = useCountUp(() => availablePoints.value, UI_TIMING.countUpBalanceDurationMs)
const animPending = useCountUp(() => pendingPoints.value, UI_TIMING.countUpDefaultDurationMs)
const animEarned = useCountUp(() => earnedPoints.value, UI_TIMING.countUpEarnedDurationMs)
const animUsed = useCountUp(() => usedTotal.value, UI_TIMING.countUpUsedDurationMs)

const latestEarn = computed(() => {
  const earnEntries = safeLedger.value.filter((ledgerEntry) => ledgerEntry.points > 0)
  return earnEntries.length ? earnEntries[earnEntries.length - 1].points : 0
})

// Live animated Apple-Ring tier dial
const RING_R = 25
const RING_CIRC = 2 * Math.PI * RING_R
const tierPct = computed(() => calcTierProgressPercent(memberState.user.qualifyingSpend))
const animPct = ref(0)

const ringOffset = computed(() => RING_CIRC * (1 - animPct.value / 100))

let rafId = 0

onMounted(() => {
  rafId = requestAnimationFrame(() => {
    rafId = 0
    animPct.value = tierPct.value
  })
})

onBeforeUnmount(() => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
})

watch(tierPct, (val) => {
  animPct.value = val
})
</script>

<template>
  <section class="wallet-pass stagger-in" style="--i: 0">
    <!-- Subtle luminous atmosphere matching brand hero palette -->
    <span class="wp-glow wp-glow-a" aria-hidden="true"></span>
    <span class="wp-glow wp-glow-b" aria-hidden="true"></span>
    <span class="wp-grid" aria-hidden="true"></span>

    <!-- Row 1: Metallic Gold Card Chip + Holder Identity + Metallic Tier Pill -->
    <div class="wp-head">
      <div class="wp-holder">
        <span class="sim-chip" aria-hidden="true">
          <svg class="sim-chip-svg" viewBox="0 0 26 20" fill="none">
            <defs>
              <linearGradient id="wpChipGold" x1="0" y1="0" x2="26" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" class="chip-stop-a" />
                <stop offset="55%" class="chip-stop-b" />
                <stop offset="100%" class="chip-stop-c" />
              </linearGradient>
            </defs>
            <rect x="0.75" y="0.75" width="24.5" height="18.5" rx="4" fill="url(#wpChipGold)" class="chip-frame" />
            <path d="M9 1v18M17 1v18M1 7h8M17 7h8M1 13h8M17 13h8" class="chip-lines" stroke-width="1" />
          </svg>
        </span>
        <div class="wp-id">
          <strong>{{ memberState.user.name }}</strong>
          <small>{{ memberState.referral.code }}</small>
        </div>
      </div>

      <span class="wp-tier">
        <BaseIcon name="crown" :size="12" />
        {{ t(currentTier.nameKey) }} · {{ currentTier.multiplier }}
      </span>
    </div>

    <!-- Row 2: Hero Balance + Animated Apple-Ring Tier Progress Dial -->
    <div class="wp-mid">
      <div class="wp-bal">
        <span class="wp-lbl">{{ t('points.availableLabel') }}</span>
        <p class="wp-num">
          {{ fmtNumber(animAvailable) }}<span>{{ t('common.pointsUnit') }}</span>
        </p>
        <span v-if="latestEarn > 0" class="wp-delta">
          <BaseIcon name="sparkle" :size="11" />
          {{ isVi ? `Gần nhất +${latestEarn}đ` : `Latest +${latestEarn} pts` }}
        </span>
      </div>

      <div class="wp-dial" :aria-label="`${tierPct}%`">
        <div class="dial-ring-wrap">
          <svg class="dial-svg" viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="wpDialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" class="dial-stop-a" />
                <stop offset="100%" class="dial-stop-b" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" :r="RING_R" class="dial-track" />
            <circle
              cx="32"
              cy="32"
              :r="RING_R"
              class="dial-arc"
              :stroke-dasharray="RING_CIRC"
              :stroke-dashoffset="ringOffset"
            />
          </svg>
          <span class="dial-pct">{{ tierPct }}%</span>
        </div>
        <span class="dial-sub">
          {{ nextTier ? (isVi ? `Lên ${t(nextTier.nameKey)}` : `To ${t(nextTier.nameKey)}`) : (isVi ? 'Hạng tối đa' : 'Top tier') }}
        </span>
      </div>
    </div>

    <!-- Row 3: 3 Frosted Liquid-Glass Stat Bento Tiles -->
    <div class="wp-stats">
      <div class="wp-stat">
        <span class="ws-lbl"><i class="ws-dot dot-gold"></i>{{ t('points.pendingLabel') }}</span>
        <b class="c-gold">{{ fmtNumber(animPending) }}</b>
      </div>
      <div class="wp-stat">
        <span class="ws-lbl"><i class="ws-dot dot-mint"></i>{{ t('points.earnedLabel') }}</span>
        <b class="c-mint">{{ fmtNumber(animEarned) }}</b>
      </div>
      <div class="wp-stat">
        <span class="ws-lbl"><i class="ws-dot dot-rose"></i>{{ t('points.usedLabel') }}</span>
        <b class="c-rose">{{ fmtNumber(animUsed) }}</b>
      </div>
    </div>

    <!-- Row 4: Pill iOS 26 Actions -->
    <div class="wp-actions">
      <BaseButton :to="ROUTE_PATHS.VOUCHERS" icon="gift" size="sm" class="wp-btn-gold">
        {{ isVi ? 'Đổi ưu đãi ngay' : 'Redeem rewards' }}
      </BaseButton>
      <RouterLink :to="ROUTE_PATHS.ACCOUNT" class="wp-btn-glass">
        <BaseIcon name="qr" :size="15" />
        <span>{{ isVi ? 'Mã QR hội viên' : 'Member QR' }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.wallet-pass {
  position: relative;
  overflow: hidden;
  border-radius: 2rem;
  padding: 1.2143rem 1.1429rem 1.1429rem;
  color: var(--c-white);
  background: var(--banner-brand-bg);
  border: var(--banner-brand-border);
  box-shadow: var(--banner-brand-shadow);
  display: grid;
  gap: 0.9286rem;
  isolation: isolate;
}

.wp-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(2.2857rem);
  pointer-events: none;
  z-index: -1;
}
.wp-glow-a {
  inline-size: 11.4286rem;
  block-size: 11.4286rem;
  inset-inline-end: -2.8571rem;
  inset-block-start: -3.5714rem;
  background: var(--c-gold-a26-13);
}
.wp-glow-b {
  inline-size: 10.7143rem;
  block-size: 10.7143rem;
  inset-inline-start: -3.2143rem;
  inset-block-end: -3.5714rem;
  background: var(--c-emerald-a34-20);
}
.wp-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: .09;
  pointer-events: none;
  background-image:
    linear-gradient(to right, var(--c-white-a24) 0.0714rem, transparent 0.0714rem),
    linear-gradient(to bottom, var(--c-white-a24) 0.0714rem, transparent 0.0714rem);
  background-size: 1.5714rem 1.5714rem;
  mask-image: radial-gradient(circle at 85% 18%, var(--c-black) 0%, transparent 72%);
}

/* Header: Brand Crest + Holder + Tier Pill */
.wp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.wp-holder {
  display: inline-flex;
  align-items: center;
  gap: 0.6429rem;
  min-inline-size: 0;
}
.sim-chip {
  flex: none;
  display: flex;
  filter: drop-shadow(0 0.1429rem 0.3571rem var(--c-black-a28));
}
.sim-chip-svg {
  inline-size: 2.0714rem;
  block-size: 1.5714rem;
  display: block;
}
.chip-stop-a { stop-color: var(--c-gold-4); }
.chip-stop-b { stop-color: var(--c-amber-1); }
.chip-stop-c { stop-color: var(--c-gold-6); }
.chip-frame { stroke: var(--c-white-a45); }
.chip-lines { stroke: var(--c-amber-4); stroke-opacity: .45; }
.wp-id { display: grid; gap: 0.0714rem; line-height: 1.16; min-inline-size: 0; }
.wp-id strong {
  font-size: 0.96rem;
  font-weight: 800;
  letter-spacing: -.015em;
  color: var(--c-white);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wp-id small {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.7314rem;
  letter-spacing: .06em;
  color: var(--c-gold-a86-15);
  font-weight: 680;
}
.wp-tier {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.3214rem 0.7857rem;
  border-radius: 71.3571rem;
  background: linear-gradient(135deg, var(--c-gold-a24-14), var(--c-amber-a22-1));
  border: 0.0714rem solid var(--c-gold-a45-18);
  color: var(--c-gold-4);
  font-size: 0.7771rem;
  font-weight: 800;
  backdrop-filter: blur(0.5714rem);
}

/* Mid: Hero Balance + Circular Tier Dial */
.wp-mid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8571rem;
}
.wp-bal { display: grid; gap: 0.1429rem; min-inline-size: 0; }
.wp-lbl {
  font-size: 0.7771rem;
  color: var(--c-white-a76);
  font-weight: 640;
  letter-spacing: .01em;
}
.wp-num {
  margin: 0;
  font-size: clamp(2.2rem, 7.6vw, 2.8571rem);
  font-weight: 870;
  letter-spacing: -.045em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: baseline;
  gap: 0.3571rem;
}
.wp-num span { font-size: 1.0057rem; font-weight: 660; color: var(--c-white-a82); }
.wp-delta {
  margin-block-start: 0.2857rem;
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.1786rem 0.6429rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a12);
  border: 0.0714rem solid var(--c-white-a16);
  font-size: 0.7543rem;
  font-weight: 740;
  color: var(--c-emerald-12);
}

/* Circular Progress Dial */
.wp-dial {
  flex: none;
  display: grid;
  justify-items: center;
  gap: 0.2143rem;
}
.dial-ring-wrap {
  position: relative;
  inline-size: 4.5714rem;
  block-size: 4.5714rem;
  flex: none;
}
.dial-svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  transform: rotate(-90deg);
}
.dial-stop-a { stop-color: var(--c-emerald-18); }
.dial-stop-b { stop-color: var(--c-gold-4); }
.dial-track {
  fill: none;
  stroke: var(--c-white-a16);
  stroke-width: 5.5;
}
.dial-arc {
  fill: none;
  stroke: url(#wpDialGrad);
  stroke-width: 5.5;
  stroke-linecap: round;
  transition: stroke-dashoffset .9s var(--spring);
}
.dial-pct {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.96rem;
  font-weight: 850;
  line-height: 1;
  text-align: center;
  font-variant-numeric: tabular-nums;
  color: var(--c-white);
  letter-spacing: -.02em;
}
.dial-sub {
  font-size: 0.7086rem;
  font-weight: 700;
  color: var(--c-white-a78);
  white-space: nowrap;
}

/* 3 Frosted Liquid Glass Bento Stat Pills */
.wp-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}
.wp-stat {
  display: grid;
  gap: 0.2143rem;
  min-inline-size: 0;
  padding: 0.6429rem 0.5714rem;
  border-radius: 1.0714rem;
  background: var(--c-white-a10);
  border: 0.0714rem solid var(--c-white-a16);
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
}
.ws-lbl {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  min-inline-size: 0;
  font-size: 0.7314rem;
  font-weight: 640;
  color: var(--c-white-a78);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ws-dot {
  inline-size: 0.4286rem;
  block-size: 0.4286rem;
  border-radius: 50%;
  flex: none;
}
.dot-gold { background: var(--c-gold-6); }
.dot-mint { background: var(--c-emerald-12); }
.dot-rose { background: var(--c-rose-6); }
.wp-stat b {
  font-size: 1.2571rem;
  font-weight: 860;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.c-gold { color: var(--c-gold-6); }
.c-mint { color: var(--c-emerald-12); }
.c-rose { color: var(--c-rose-6); }

/* Pill Actions */
.wp-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.wp-btn-gold {
  background: linear-gradient(135deg, var(--c-gold-4), var(--c-gold-7)) !important;
  color: var(--c-amber-10) !important;
  border-radius: 71.3571rem;
  min-inline-size: 0;
  min-block-size: 2.9286rem;
  padding-inline: 0.6429rem;
  font-weight: 820;
  font-size: 0.9143rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 0.5714rem 1.2857rem var(--c-amber-a30-7) !important;
}
.wp-btn-glass {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4286rem;
  min-inline-size: 0;
  min-block-size: 2.9286rem;
  padding-inline: 0.6429rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a14);
  border: 0.0714rem solid var(--c-white-a26);
  color: var(--c-white);
  text-decoration: none;
  font-size: 0.9143rem;
  font-weight: 760;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
  transition: transform .15s var(--spring-bounce), background .15s;
}
.wp-btn-glass:active { transform: scale(.96); }

@media (max-width: 22.499rem) {
  .wp-btn-gold,
  .wp-btn-glass {
    font-size: 0.8229rem;
    padding-inline: 0.4286rem;
  }
}
</style>

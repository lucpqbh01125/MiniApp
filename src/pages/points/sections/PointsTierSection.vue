<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BaseCard, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LOYALTY_RULES, LOYALTY_TIERS } from '@/constants'
import { currentTier, memberState, nextTier } from '@/stores'
import { calcTierProgressPercent } from '@/utils'

const { isVi, t } = useI18n()
const { fmtCurrency } = useFormat()

const targetProgress = computed(() => calcTierProgressPercent(memberState.user.qualifyingSpend))
const animatedWidth = ref(0)

const currentIdx = computed(() =>
  Math.max(0, LOYALTY_TIERS.findIndex((item) => item.code === currentTier.value.code)),
)

function thresholdLabel(tier) {
  if (tier.min === 0) return isVi.value ? 'Mặc định' : 'Default'
  const millions = tier.min / 1_000_000
  return isVi.value ? `Từ ${millions} triệu` : `From ${millions}M`
}

function shortMilestone(tier) {
  if (tier.min === 0) return '0 VND'
  const millions = tier.min / 1_000_000
  return isVi.value ? `${millions}tr` : `${millions}M`
}

const remainingToNextTier = computed(() => {
  if (!nextTier.value) return 0
  return Math.max(0, nextTier.value.min - (Number(memberState.user.qualifyingSpend) || 0))
})

let rafId = 0

onMounted(() => {
  rafId = requestAnimationFrame(() => {
    rafId = 0
    animatedWidth.value = targetProgress.value
  })
})

onBeforeUnmount(() => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
})

watch(targetProgress, (val) => {
  animatedWidth.value = val
})
</script>

<template>
  <BaseCard as="section" class="section tier-card stagger-in" style="--i: 2">
    <!-- Header -->
    <div class="tier-head">
      <div class="th-left">
        <span class="th-ico"><BaseIcon name="crown" :size="15" /></span>
        <div class="th-copy">
          <h2>{{ t('points.tierTitle') }}</h2>
          <p>{{ isVi ? 'Chi tiêu thực thu 3 tháng gần nhất' : t('points.tierSub') }}</p>
        </div>
      </div>
      <span class="th-badge" :class="`tb-${currentTier.code}`">
        <BaseIcon name="crown" :size="11" />
        {{ t(currentTier.nameKey) }} · {{ currentTier.multiplier }}
      </span>
    </div>

    <!-- 3-Node Milestone Journey Rail -->
    <div class="journey-wrap">
      <div
        class="journey-track"
        role="progressbar"
        :aria-valuenow="targetProgress"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="t('points.tierTitle')"
      >
        <span class="journey-fill" :style="{ width: `${animatedWidth}%` }"></span>
        <span
          v-for="(tier, idx) in LOYALTY_TIERS"
          :key="tier.code"
          class="j-node"
          :class="{ reached: idx <= currentIdx, current: idx === currentIdx }"
          :style="{ insetInlineStart: `${idx * 50}%` }"
          aria-hidden="true"
        ></span>
      </div>
      <div class="j-labels" aria-hidden="true">
        <span
          v-for="(tier, idx) in LOYALTY_TIERS"
          :key="tier.code"
          :class="{ on: idx <= currentIdx }"
        >
          {{ shortMilestone(tier) }}
        </span>
      </div>
    </div>

    <!-- Highlighted Next Milestone Callout -->
    <div v-if="nextTier" class="next-pill">
      <span class="np-ico"><BaseIcon name="sparkle" :size="13" /></span>
      <p>
        {{
          isVi
            ? `Chi tiêu thêm ${fmtCurrency(remainingToNextTier)} lên ${t(nextTier.nameKey)} · thưởng +${LOYALTY_RULES.tierUpgradeGoldBonus}đ`
            : t('points.tierNext', {
                amount: fmtCurrency(remainingToNextTier),
                tier: t(nextTier.nameKey),
                bonus: LOYALTY_RULES.tierUpgradeGoldBonus,
              })
        }}
      </p>
    </div>
    <div v-else class="next-pill next-max">
      <span class="np-ico"><BaseIcon name="check" :size="13" /></span>
      <p>{{ isVi ? 'Bạn đang ở hạng cao nhất · nhân ×1,2 điểm mọi đơn hàng' : 'Top tier unlocked · ×1.2 points on every order' }}</p>
    </div>

    <!-- 3 Metallic Material Tier Cards -->
    <ol class="tiers">
      <li
        v-for="(tier, idx) in LOYALTY_TIERS"
        :key="tier.code"
        class="tier-tile"
        :class="[`tt-${tier.code}`, { on: tier.code === currentTier.code, passed: idx < currentIdx }]"
      >
        <div class="tt-top">
          <span class="tt-mult">{{ tier.multiplier }}</span>
          <span v-if="tier.code === currentTier.code" class="tt-check" :aria-label="isVi ? 'Hạng hiện tại' : 'Current tier'">
            <BaseIcon name="check" :size="10" />
          </span>
          <BaseIcon v-else-if="tier.code === 'gold'" name="crown" :size="12" class="tt-crown-muted" />
        </div>
        <b class="tt-name">{{ t(tier.nameKey) }}</b>
        <small class="tt-min">{{ thresholdLabel(tier) }}</small>
      </li>
    </ol>
  </BaseCard>
</template>

<style scoped>
.tier-card {
  padding: 1.0714rem;
  border-radius: 1.5714rem;
  display: grid;
  gap: 0.9286rem;
}

.tier-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.th-left {
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  min-inline-size: 0;
}
.th-ico {
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  border-radius: 0.7857rem;
  background: linear-gradient(145deg, var(--c-gold-1), var(--c-gold-2));
  border: 0.0714rem solid var(--c-amber-a22-1);
  color: var(--c-amber-2);
  display: grid;
  place-items: center;
  flex: none;
}
.th-copy { min-inline-size: 0; display: grid; gap: 0.0714rem; }
.th-copy h2 {
  margin: 0;
  font-size: 1.0743rem;
  font-weight: 820;
  letter-spacing: -.018em;
  line-height: 1.15;
}
.th-copy p {
  margin: 0;
  font-size: 0.7771rem;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.th-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.2857rem 0.6429rem;
  border-radius: 71.3571rem;
  font-size: 0.7543rem;
  font-weight: 800;
  white-space: nowrap;
}
.tb-member { background: var(--green-50); color: var(--green-700); border: 0.0714rem solid var(--c-emerald-a16-12); }
.tb-silver { background: var(--c-sky-3); color: var(--c-sky-2); border: 0.0714rem solid var(--c-sky-a22-4); }
.tb-gold { background: var(--c-gold-2); color: var(--c-amber-2); border: 0.0714rem solid var(--c-amber-a22-1); }

/* ---------- 3-Node Milestone Journey Rail ---------- */
.journey-wrap {
  display: grid;
  gap: 0.4286rem;
  padding-inline: 0.3571rem;
}
.journey-track {
  position: relative;
  block-size: 0.5714rem;
  border-radius: 71.3571rem;
  background: var(--input-fill);
}
.journey-fill {
  position: relative;
  display: block;
  block-size: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--green-600) 0%, var(--c-emerald-17) 52%, var(--gold) 100%);
  transition: width .85s var(--spring);
  overflow: hidden;
}
.journey-fill::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, var(--c-white-a45) 50%, transparent 100%);
  animation: bar-glint 2.8s ease-in-out infinite;
}
@keyframes bar-glint {
  from { transform: translateX(-100%); }
  to { transform: translateX(180%); }
}
@media (prefers-reduced-motion: reduce) {
  .journey-fill::after { animation: none; }
}

.j-node {
  position: absolute;
  inset-block-start: 50%;
  transform: translate(-50%, -50%);
  inline-size: 0.9286rem;
  block-size: 0.9286rem;
  border-radius: 50%;
  background: var(--c-white);
  border: 0.1786rem solid var(--c-neutral-2);
  box-shadow: 0 0.0714rem 0.2857rem var(--c-black-a12);
  transition: border-color .3s ease, transform .3s var(--spring-bounce);
}
.j-node.reached {
  border-color: var(--green-600);
}
.j-node.current {
  inline-size: 1.0714rem;
  block-size: 1.0714rem;
  border-color: var(--c-amber-1);
  box-shadow: 0 0 0 0.2143rem var(--c-amber-a22-1);
}

.j-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.7314rem;
  font-weight: 700;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.j-labels span.on { color: var(--ink-2); }

/* ---------- Next Milestone Callout Pill ---------- */
.next-pill {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5714rem 0.7857rem;
  border-radius: 0.9286rem;
  background: linear-gradient(135deg, var(--c-emerald-8) 0%, var(--c-emerald-9) 100%);
  border: 0.0714rem solid var(--c-forest-a8-14);
}
.next-pill.next-max {
  background: linear-gradient(135deg, var(--c-gold-9) 0%, var(--c-gold-1) 100%);
  border-color: var(--c-amber-a22-1);
}
.np-ico {
  inline-size: 1.5714rem;
  block-size: 1.5714rem;
  border-radius: 50%;
  background: var(--c-white);
  color: var(--green-700);
  display: grid;
  place-items: center;
  flex: none;
  box-shadow: 0 0.1429rem 0.3571rem var(--c-forest-a8-14);
}
.next-pill.next-max .np-ico { color: var(--c-amber-2); }
.next-pill p {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 660;
  color: var(--ink-2);
  line-height: 1.35;
}

/* ---------- 3 Metallic Material Tier Cards ---------- */
.tiers {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5714rem;
}
.tier-tile {
  border-radius: 1.1429rem;
  padding: 0.7143rem 0.6429rem;
  display: grid;
  gap: 0.25rem;
  align-content: start;
  min-inline-size: 0;
  border: 0.0714rem solid var(--line);
  background: var(--c-emerald-8);
  transition: transform .18s var(--spring-bounce), border-color .2s, box-shadow .2s;
}
.tt-member {
  background: linear-gradient(160deg, var(--c-white) 0%, var(--c-emerald-8) 100%);
}
.tt-silver {
  background: linear-gradient(160deg, var(--c-white) 0%, var(--c-sky-3) 100%);
}
.tt-gold {
  background: linear-gradient(160deg, var(--c-gold-9) 0%, var(--c-gold-1) 100%);
}

.tier-tile.on {
  transform: translateY(-0.1071rem);
}
.tt-member.on {
  border-color: var(--green-600);
  box-shadow: 0 0.3571rem 1rem var(--c-emerald-a16-12);
}
.tt-silver.on {
  border-color: var(--c-sky-2);
  box-shadow: 0 0.3571rem 1rem var(--c-sky-a22-4);
}
.tt-gold.on {
  border-color: var(--c-amber-1);
  background: linear-gradient(160deg, var(--c-gold-1) 0%, var(--c-gold-2) 100%);
  box-shadow: 0 0.3571rem 1rem var(--c-amber-a22-1);
}

.tt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.2143rem;
}
.tt-mult {
  padding: 0.1071rem 0.4286rem;
  border-radius: 71.3571rem;
  font-size: 0.7086rem;
  font-weight: 820;
  font-variant-numeric: tabular-nums;
  background: var(--c-white-a90);
  border: 0.0714rem solid var(--line);
  color: var(--ink-2);
}
.tt-member.on .tt-mult { background: var(--green-100); border-color: transparent; color: var(--green-700); }
.tt-silver.on .tt-mult { background: var(--c-sky-4); border-color: transparent; color: var(--c-sky-2); }
.tt-gold.on .tt-mult { background: var(--c-gold-3); border-color: transparent; color: var(--c-amber-4); }

.tt-check {
  inline-size: 1.2143rem;
  block-size: 1.2143rem;
  border-radius: 50%;
  background: var(--green-600);
  color: var(--c-white);
  display: grid;
  place-items: center;
  flex: none;
}
.tt-silver.on .tt-check { background: var(--c-sky-2); }
.tt-gold.on .tt-check { background: var(--c-amber-1); }
.tt-crown-muted { color: var(--c-amber-1); opacity: .7; flex: none; }

.tt-name {
  margin-block-start: 0.1429rem;
  font-size: 0.8914rem;
  font-weight: 820;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tt-min {
  font-size: 0.7314rem;
  font-weight: 620;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

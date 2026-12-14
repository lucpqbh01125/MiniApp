<script setup>
import { computed } from 'vue'
import { BaseBadge, BaseButton, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { loyaltyService } from '@/services'
import { availablePoints } from '@/stores'

const props = defineProps({
  rewards: { type: Array, required: true },
})
const emit = defineEmits(['select'])

const { t } = useI18n()
const { fmtNumber } = useFormat()

const TINT_TONE = {
  sand: 'lg-amber',
  teal: 'lg-teal',
  gold: 'lg-gold',
}

const rewardCards = computed(() => {
  const availableBalance = availablePoints.value
  return props.rewards.map((reward) => {
    const stock = loyaltyService.getRewardStock(reward.id)
    const state = stock <= 0 ? 'out' : availableBalance < reward.points ? 'short' : 'ok'
    return {
      reward,
      stock,
      state,
      progressPct: Math.min(100, Math.round((availableBalance / Math.max(1, reward.points)) * 100)),
      tone: state === 'out' ? 'lg-slate' : (TINT_TONE[reward.tint] || 'lg-emerald'),
      shortfall: Math.max(0, reward.points - availableBalance),
    }
  })
})
</script>

<template>
  <section class="stack panel">
    <article
      v-for="(item, idx) in rewardCards"
      :key="item.reward.id"
      class="ticket card stagger-in"
      :class="[`t-${item.reward.tint}`, { 't-out': item.state === 'out' }]"
      :style="{ '--i': idx }"
    >
      <!-- Top Stub -->
      <div class="t-head">
        <span class="lg-ico lg-lg" :class="item.tone">
          <BaseIcon :name="item.reward.type === 'Voucher' ? 'ticket' : item.reward.type === 'Quà tặng' ? 'gift' : 'sprout'" :size="22" />
        </span>

        <div class="grow">
          <div class="row-between">
            <BaseBadge :tone="item.reward.type === 'Quà tặng' ? 'gold' : item.reward.type === 'Dịch vụ' ? 'blue' : 'green'">
              {{ item.reward.type }}
            </BaseBadge>
            <span class="t-cost">
              <b>{{ fmtNumber(item.reward.points) }}</b>
              <small>{{ t('common.pointsUnit') }}</small>
            </span>
          </div>
          <h2>{{ item.reward.title }}</h2>
          <p class="muted small">{{ item.reward.desc }}</p>
        </div>
      </div>

      <!-- Perforated Ticket Divider with Notches -->
      <div class="t-tear" aria-hidden="true">
        <span class="notch notch-l"></span>
        <span class="dash"></span>
        <span class="notch notch-r"></span>
      </div>

      <!-- Bottom Action Bar -->
      <div class="t-foot">
        <div class="t-meta">
          <span class="muted small">
            {{ t('vouchers.validStock', { days: item.reward.validDays, stock: item.stock }) }}
          </span>
          <div v-if="item.state === 'short'" class="mini-bar" aria-hidden="true">
            <span :style="{ width: `${item.progressPct}%` }"></span>
          </div>
        </div>

        <BaseButton
          size="sm"
          :variant="item.state === 'ok' ? 'primary' : 'secondary'"
          :disabled="item.state !== 'ok'"
          @click="emit('select', item.reward)"
        >
          {{
            item.state === 'out'
              ? t('vouchers.outOfStock')
              : item.state === 'short'
                ? t('vouchers.shortPoints', { points: fmtNumber(item.shortfall) })
                : t('vouchers.redeemNow')
          }}
        </BaseButton>
      </div>
    </article>
  </section>
</template>

<style scoped>
.panel { margin-block-start: 1rem; gap: 1rem; }

.ticket {
  position: relative;
  border-radius: 1.5714rem;
  overflow: visible;
  transition: transform .18s var(--spring-bounce), box-shadow .18s;
}
.ticket:hover { transform: translateY(-0.1429rem); box-shadow: var(--shadow-md); }
.ticket.t-out { opacity: .66; }

.t-head {
  display: flex;
  gap: 0.8571rem;
  padding: 1.0714rem 1.0714rem 0.8571rem;
  align-items: flex-start;
}
.t-head .grow { flex: 1; min-inline-size: 0; display: grid; gap: 0.3571rem; }
.t-head h2 { font-size: 1.1429rem; font-weight: 780; line-height: 1.25; }
.t-head p { margin: 0; font-size: 0.8914rem; line-height: 1.42; }

.t-cost {
  display: inline-flex;
  align-items: baseline;
  gap: 0.2143rem;
  color: var(--green-700);
  font-variant-numeric: tabular-nums;
}
.t-cost b { font-size: 1.28rem; font-weight: 850; }
.t-cost small { font-size: 0.8229rem; font-weight: 650; opacity: .82; }

.t-tear {
  position: relative;
  display: flex;
  align-items: center;
  block-size: 1.1429rem;
}
.dash {
  flex: 1;
  margin-inline: 1rem;
  border-block-start: 0.1071rem dashed var(--line-strong);
}
.notch {
  position: absolute;
  inline-size: 1.1429rem;
  block-size: 1.1429rem;
  border-radius: 50%;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.notch-l { inset-inline-start: -0.6429rem; }
.notch-r { inset-inline-end: -0.6429rem; }

.t-foot {
  padding: 0.5714rem 1.0714rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
}
.t-meta { flex: 1; min-inline-size: 0; display: grid; gap: 0.4286rem; }
.t-meta span { font-size: 0.8457rem; }

.mini-bar {
  block-size: 0.3571rem;
  border-radius: 71.3571rem;
  background: var(--input-fill);
  overflow: hidden;
  max-inline-size: 9.2857rem;
}
.mini-bar span {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: linear-gradient(90deg, var(--green-600), var(--gold));
}
</style>

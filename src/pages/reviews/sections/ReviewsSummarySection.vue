<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { BaseButton, BaseCard, BaseIcon, BasePageHeader, BaseStarRating } from '@/components/base'
import { useI18n } from '@/composables'
import { LOYALTY_RULES, ROUTE_PATHS } from '@/constants'

const props = defineProps({
  stats: { type: Object, required: true },
  newProductId: { type: String, default: '' },
})

const { isVi, t } = useI18n()
const safeAvg = computed(() => {
  const numeric = Number(props.stats?.avg)
  return Number.isFinite(numeric) ? numeric : 0
})
const safeBreakdown = computed(() => (Array.isArray(props.stats?.breakdown) ? props.stats.breakdown : []))
const mounted = ref(false)
let rafId = 0

onMounted(() => {
  rafId = requestAnimationFrame(() => {
    rafId = 0
    mounted.value = true
  })
})

onBeforeUnmount(() => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
})
</script>

<template>
  <section class="stack">
    <BasePageHeader :eyebrow="t('reviews.eyebrow')" :title="t('reviews.title')" :subtitle="t('reviews.subtitle')" />

    <!-- App Store Style Ratings Breakdown Card -->
    <BaseCard class="overall stagger-in" style="--i: 0">
      <div class="ov-left">
        <b>{{ isVi ? safeAvg.toFixed(1).replace('.', ',') : safeAvg.toFixed(1) }}</b>
        <BaseStarRating :value="safeAvg" small />
        <small class="muted">{{ t('reviews.approvedCount', { count: stats?.count ?? 0 }) }}</small>
      </div>

      <div class="ov-bars" aria-hidden="true">
        <div v-for="row in safeBreakdown" :key="row.star" class="bar-row">
          <span class="b-lbl">{{ row.star }} ★</span>
          <span class="b-track">
            <span class="b-fill" :style="{ width: mounted ? `${row.percent}%` : '0%' }"></span>
          </span>
          <span class="b-cnt">{{ row.count }}</span>
        </div>
      </div>
    </BaseCard>

    <!-- Rich Dark-Emerald Review Bonus Invite (Clean stacked layout, no text squishing) -->
    <article v-if="newProductId" class="invite stagger-in" style="--i: 1">
      <div class="inv-glow" aria-hidden="true"></div>
      <div class="inv-top">
        <span class="inv-ico"><BaseIcon name="gift" :size="20" /></span>
        <div class="grow">
          <h2>{{ t('reviews.inviteTitle', { points: LOYALTY_RULES.newProductReviewPoints }) }}</h2>
          <p>{{ t('reviews.inviteDesc', { days: LOYALTY_RULES.newProductMinUsedDays }) }}</p>
        </div>
      </div>
      <BaseButton :to="{ path: ROUTE_PATHS.REVIEW_WRITE, query: { sp: newProductId } }" block size="sm" class="inv-btn">
        {{ t('reviews.writeBtn') }}
      </BaseButton>
    </article>
  </section>
</template>

<style scoped>
.overall {
  padding: var(--card-pad);
  border-radius: 1.5714rem;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  align-items: center;
}
.ov-left {
  display: grid;
  justify-items: center;
  gap: 0.2857rem;
  padding-inline-end: 1rem;
  border-inline-end: 0.0714rem solid var(--line);
}
.ov-left b {
  font-size: 2.9143rem;
  font-weight: 850;
  line-height: 1;
  letter-spacing: -.04em;
  font-variant-numeric: tabular-nums;
}
.ov-left small { font-size: 0.8229rem; font-weight: 600; text-align: center; }

.ov-bars { display: grid; gap: 0.3571rem; }
.bar-row {
  display: grid;
  grid-template-columns: 2rem 1fr 1.2857rem;
  align-items: center;
  gap: 0.5714rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.b-lbl { text-align: end; }
.b-track {
  block-size: 0.4286rem;
  border-radius: 71.3571rem;
  background: var(--input-fill);
  overflow: hidden;
}
.b-fill {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: linear-gradient(90deg, var(--c-gold-10), var(--c-amber-1));
  transition: width .7s var(--spring);
}
.b-cnt { text-align: end; }

.invite {
  position: relative;
  overflow: hidden;
  padding: 1.1429rem;
  border-radius: 1.5714rem;
  display: grid;
  gap: 0.8571rem;
  color: var(--c-white);
  background:
    radial-gradient(90% 95% at 100% 0%, var(--c-gold-a46-23) 0%, transparent 55%),
    radial-gradient(80% 90% at 0% 100%, var(--c-sky-a32-11) 0%, transparent 54%),
    linear-gradient(135deg, var(--c-emerald-2) 0%, var(--c-teal-1) 60%, var(--c-forest-1) 100%);
  box-shadow: 0 1.1429rem 2.4286rem -0.4286rem var(--c-emerald-a34-2), inset 0 0.0714rem 0 var(--c-white-a26);
}
.inv-glow {
  position: absolute;
  inline-size: 11.4286rem;
  block-size: 11.4286rem;
  inset-inline-end: -2.5rem;
  inset-block-start: -3.9286rem;
  border-radius: 50%;
  background: radial-gradient(circle, var(--c-gold-a32-24), transparent 70%);
  pointer-events: none;
}
.inv-top {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 0.8571rem;
  align-items: flex-start;
}
.inv-ico {
  inline-size: 3rem;
  block-size: 3rem;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  background: radial-gradient(120% 120% at 26% 18%, var(--c-white-a26), var(--c-gold-a26-25) 58%, var(--c-white-a6) 100%);
  border: 0.0714rem solid var(--c-white-a26);
  backdrop-filter: blur(0.8571rem);
  color: var(--c-gold-5);
  box-shadow: inset 0 0.0714rem 0.0714rem var(--c-white-a35), 0 0.4286rem 1rem var(--c-black-a20);
}
.inv-top .grow { flex: 1; min-inline-size: 0; }
.invite h2 { font-size: 1.0971rem; font-weight: 780; color: var(--c-white); line-height: 1.28; }
.invite p { margin: 0.2857rem 0 0; font-size: 0.8914rem; color: var(--c-white-a82); line-height: 1.45; }
.inv-btn {
  position: relative;
  z-index: 1;
  background: var(--c-white) !important;
  color: var(--c-forest-8) !important;
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a16) !important;
}

@media (max-width: 22.499rem) {
  .overall {
    gap: 0.7143rem;
  }
  .ov-left {
    padding-inline-end: 0.7143rem;
  }
  .ov-left b {
    font-size: 2.4rem;
  }
  .bar-row {
    gap: 0.3571rem;
  }
}
</style>

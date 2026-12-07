<script setup>
import { BaseCard, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LOYALTY_RULES } from '@/constants'
import { memberState } from '@/stores'

const { t } = useI18n()
const { fmtDate } = useFormat()
</script>

<template>
  <BaseCard as="section" padded class="section hist-card stagger-in" style="--i: 2">
    <h2 class="h2">{{ t('cropReport.historyTitle') }}</h2>
    <ul v-if="memberState.cropReports.length" class="list">
      <li v-for="report in memberState.cropReports" :key="report.id" class="rep-row">
        <span class="lg-ico lg-sm lg-rose"><BaseIcon name="camera" :size="18" /></span>
        <span class="grow">
          <strong>{{ report.crop }} · {{ (Array.isArray(report.symptoms) ? report.symptoms : []).join(', ') }}</strong>
          <small>{{ fmtDate(report.date) }} · {{ report.status }} · {{ t('cropReport.photosCount', { count: report.photos }) }}</small>
        </span>
        <span :class="report.rewarded ? 'rep-pill' : 'muted small'">
          {{ report.rewarded ? t('cropReport.rewardPending', { points: LOYALTY_RULES.cropReportPoints }) : t('cropReport.noReward') }}
        </span>
      </li>
    </ul>
    <p v-else class="muted small empty-p">{{ t('cropReport.historyEmpty') }}</p>
  </BaseCard>
</template>

<style scoped>
.hist-card { border-radius: 1.5714rem; }
.h2 { font-size: 1.1429rem; font-weight: 780; }
.list { list-style: none; margin: 0.8571rem 0 0; padding: 0; display: grid; gap: 0.5714rem; }
.rep-row {
  display: flex;
  align-items: center;
  gap: 0.7857rem;
  padding: 0.7143rem 0.7857rem;
  border-radius: 1.0714rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.rep-row .grow { flex: 1; min-inline-size: 0; }
.rep-row strong { display: block; font-size: 0.9829rem; font-weight: 700; }
.rep-row small { display: block; font-size: 0.8457rem; color: var(--ink-3); margin-block-start: 0.1429rem; }
.rep-pill {
  padding: 0.2857rem 0.5714rem;
  border-radius: 0.6429rem;
  background: var(--sand);
  color: var(--sand-700);
  font-size: 0.8229rem;
  font-weight: 800;
  white-space: nowrap;
}
.empty-p { margin: 0.5714rem 0 0; }
</style>

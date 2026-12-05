<script setup>
import { computed } from 'vue'
import { BaseCard, BaseNotice } from '@/components/base'
import { useI18n } from '@/composables'
import { LOYALTY_RULES } from '@/constants'

const { t } = useI18n()

const steps = computed(() => [
  { tone: 'lg-indigo', title: t('referral.step1Title'), desc: t('referral.step1Desc') },
  { tone: 'lg-sky', title: t('referral.step2Title'), desc: t('referral.step2Desc') },
  {
    tone: 'lg-amber',
    title: t('referral.step3Title'),
    desc: t('referral.step3Desc', {
      inviter: LOYALTY_RULES.referralInviterPoints,
      invitee: LOYALTY_RULES.referralInviteePoints,
    }),
  },
])
</script>

<template>
  <BaseCard as="section" padded class="section how-card stagger-in" style="--i: 1">
    <h2 class="h2">{{ t('referral.howTitle') }}</h2>
    <ol class="how">
      <li v-for="(step, idx) in steps" :key="step.title" class="how-item">
        <span class="lg-ico lg-sm step-num" :class="step.tone" aria-hidden="true">{{ idx + 1 }}</span>
        <div class="grow">
          <strong>{{ step.title }}</strong>
          <p class="small muted">{{ step.desc }}</p>
        </div>
      </li>
    </ol>
    <BaseNotice tone="warn" icon="alert">
      {{ t('referral.antiFraud', { cap: LOYALTY_RULES.referralMonthlyCap }) }}
    </BaseNotice>
  </BaseCard>
</template>

<style scoped>
.how-card { border-radius: 1.7143rem; }
.h2 { font-size: 1.1657rem; font-weight: 800; }
.how { list-style: none; margin: 1rem 0; padding: 0; display: grid; gap: 0.7143rem; }
.how-item {
  display: flex;
  gap: 0.8571rem;
  align-items: flex-start;
  padding: 0.7857rem 0.8571rem;
  border-radius: 1.1429rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.how-item .grow { flex: 1; min-inline-size: 0; }
.how-item strong { display: block; font-size: 1.0057rem; font-weight: 740; }
.how-item p { margin: 0.1429rem 0 0; font-size: 0.8914rem; line-height: 1.42; }
.step-num { font-size: 1.0514rem; font-weight: 850; }
</style>

<script setup>
import { BaseButton, BaseIcon } from '@/components/base'
import { useI18n, useShare } from '@/composables'
import { LOYALTY_RULES, STORE_INFO } from '@/constants'
import { memberState } from '@/stores'

const { t } = useI18n()
const { copyText, shareContent } = useShare()

function onCopy() {
  copyText(memberState.referral.code, t('referral.copiedCode'), t('referral.copyFailed'))
}

function onShare() {
  const text = t('referral.shareText', { store: STORE_INFO.name, code: memberState.referral.code })
  shareContent({
    title: t('referral.shareTitle', { store: STORE_INFO.name }),
    text,
    fallbackText: text,
    copiedMsg: t('referral.copiedInvite'),
    errorMsg: t('referral.copyFailed'),
  })
}
</script>

<template>
  <section class="ref-hero stagger-in" style="--i: 0">
    <span class="r-orb r-orb-1" aria-hidden="true"></span>
    <span class="r-orb r-orb-2" aria-hidden="true"></span>

    <div class="ref-top">
      <p class="eyebrow">{{ t('referral.eyebrow') }}</p>
      <span class="reward-chip">
        <BaseIcon name="gift" :size="12" />
        +{{ LOYALTY_RULES.referralInviterPoints }} / +{{ LOYALTY_RULES.referralInviteePoints }}
      </span>
    </div>

    <h1>{{ t('referral.title') }}</h1>

    <div class="code-ticket">
      <div class="code-head">
        <span>{{ t('referral.yourCode') }}</span>
        <b>{{ memberState.referral.code }}</b>
      </div>
      <div class="code-acts">
        <BaseButton size="sm" icon="copy" :icon-size="15" class="btn-white" @click="onCopy">
          {{ t('common.copy') }}
        </BaseButton>
        <BaseButton size="sm" icon="share" :icon-size="15" class="btn-sun" @click="onShare">
          {{ t('common.share') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ref-hero {
  position: relative;
  overflow: hidden;
  border-radius: 2rem;
  padding: 1.4286rem 1.2857rem 1.2857rem;
  color: var(--c-white);
  background:
    radial-gradient(95% 95% at 100% 0%, var(--c-gold-a50-21) 0%, transparent 54%),
    radial-gradient(85% 90% at 0% 100%, var(--c-emerald-a52-36) 0%, transparent 56%),
    linear-gradient(135deg, var(--c-indigo-5) 0%, var(--c-teal-1) 55%, var(--c-emerald-2) 100%);
  box-shadow: 0 1.4286rem 3.1429rem -0.5714rem var(--c-indigo-a32-1), inset 0 0.0714rem 0 var(--c-white-a30);
  display: grid;
  gap: 0.8571rem;
  isolation: isolate;
}
.r-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(2rem);
  pointer-events: none;
  z-index: -1;
}
.r-orb-1 {
  inline-size: 12.8571rem;
  block-size: 12.8571rem;
  inset-inline-end: -2.8571rem;
  inset-block-start: -3.9286rem;
  background: var(--c-gold-a46-22);
}
.r-orb-2 {
  inline-size: 11.4286rem;
  block-size: 11.4286rem;
  inset-inline-start: -3.2143rem;
  inset-block-end: -3.9286rem;
  background: var(--c-sky-a42-10);
}
.ref-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.ref-hero .eyebrow { color: var(--c-gold-4); margin: 0; }
.reward-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a20);
  border: 0.0714rem solid var(--c-white-a32);
  backdrop-filter: blur(0.7143rem);
  color: var(--c-gold-4);
  font-size: 0.8229rem;
  font-weight: 800;
}
.ref-hero h1 { font-size: 1.6914rem; font-weight: 850; line-height: 1.18; color: var(--c-white); }

.code-ticket {
  background: var(--c-white-a16);
  border: 0.0714rem solid var(--c-white-a28);
  backdrop-filter: blur(1rem);
  border-radius: 1.4286rem;
  padding: 1rem;
  display: grid;
  gap: 0.8571rem;
}
.code-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5714rem;
  flex-wrap: wrap;
}
.code-head span { font-size: 0.8457rem; font-weight: 650; color: var(--c-white-a82); }
.code-head b {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 1.6rem;
  font-weight: 850;
  letter-spacing: .08em;
  color: var(--c-white);
}
.code-acts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.code-acts > * { min-inline-size: 0; }
.btn-white {
  background: var(--c-white) !important;
  color: var(--c-forest-1) !important;
  box-shadow: 0 0.4286rem 1.1429rem var(--c-black-a16) !important;
}
.btn-sun {
  background: linear-gradient(135deg, var(--c-amber-1) 0%, var(--c-amber-14) 100%) !important;
  color: var(--c-white) !important;
  box-shadow: 0 0.4286rem 1.2857rem var(--c-amber-a38-10) !important;
}
</style>

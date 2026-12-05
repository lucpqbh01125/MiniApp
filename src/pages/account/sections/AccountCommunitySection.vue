<script setup>
import { computed } from 'vue'
import { BaseButton, BaseCard, BaseIcon, BaseTabs } from '@/components/base'
import { useI18n, useToast } from '@/composables'
import { LOCALES } from '@/constants'

const { locale, t, setLocale } = useI18n()
const { notify } = useToast()

const langModel = computed({
  get: () => locale.value,
  set: (v) => setLocale(v),
})

const langItems = [
  { value: LOCALES.VI, label: 'Tiếng Việt' },
  { value: LOCALES.EN, label: 'English' },
]
</script>

<template>
  <section class="section stack">
    <BaseCard padded class="stagger-in" style="--i: 4">
      <div class="pref-item">
        <p class="g-title">{{ t('common.language') }}</p>
        <BaseTabs v-model="langModel" :items="langItems" :label="t('common.language')" />
      </div>
    </BaseCard>

    <BaseCard padded class="oa-card stagger-in" style="--i: 5">
      <div class="oa-top">
        <span class="lg-ico lg-sky"><BaseIcon name="chat" :size="19" /></span>
        <div class="grow">
          <h2 class="oa-title">{{ t('account.communityTitle') }}</h2>
          <p class="muted small">{{ t('account.communityDesc') }}</p>
        </div>
      </div>
      <BaseButton variant="secondary" block size="sm" icon="chat" @click="notify(t('account.zaloToast'))">
        {{ t('account.followZalo') }}
      </BaseButton>
    </BaseCard>
  </section>
</template>

<style scoped>
.pref-item { display: grid; gap: 0.5714rem; }
.g-title {
  margin: 0;
  font-size: 0.8457rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--ink-3);
}
.oa-card {
  display: grid;
  gap: 0.8571rem;
  background: linear-gradient(145deg, var(--card) 0%, var(--green-50) 100%);
}
.oa-top { display: flex; gap: 0.8571rem; align-items: flex-start; }
.oa-title { font-size: 1.0971rem; margin-block-end: 0.2143rem; }
.oa-top p { margin: 0; }
.reset-row { justify-content: center; }
</style>

<script setup>
import { ref } from 'vue'
import { BaseBadge, BaseDialog, BaseQrCode } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { STORE_INFO } from '@/constants'
import { currentTier, memberState } from '@/stores'
import AccountCommunitySection from './sections/AccountCommunitySection.vue'
import AccountMenuSection from './sections/AccountMenuSection.vue'
import AccountProfileSection from './sections/AccountProfileSection.vue'
import ProfileEditSheet from './sections/ProfileEditSheet.vue'
import QrScanSheet from './sections/QrScanSheet.vue'

const { t } = useI18n()
const { maskPhone } = useFormat()

const cardOpen = ref(false)
const editOpen = ref(false)
const scanOpen = ref(false)
</script>

<template>
  <div class="page">
    <AccountProfileSection
      @open-card="cardOpen = true"
      @open-edit="editOpen = true"
      @open-scan="scanOpen = true"
    />
    <AccountMenuSection />
    <AccountCommunitySection />

    <BaseDialog :open="cardOpen" :title="t('account.memberCardBtn')" @close="cardOpen = false">
      <div class="member-card">
        <div class="row-between">
          <strong>{{ STORE_INFO.name }}</strong>
          <BaseBadge tone="gold">{{ t(currentTier.nameKey) }}</BaseBadge>
        </div>
        <BaseQrCode :value="memberState.referral.code" :size="172" />
        <p class="qr-code-txt">{{ memberState.referral.code }}</p>
        <p><strong>{{ memberState.user.name }}</strong><br /><span class="small">{{ maskPhone(memberState.user.phone) }}</span></p>
      </div>
      <p class="small muted note-gap">{{ t('account.memberCardNote') }}</p>
    </BaseDialog>

    <ProfileEditSheet :open="editOpen" @close="editOpen = false" />
    <QrScanSheet :open="scanOpen" @close="scanOpen = false" />
  </div>
</template>

<style scoped>
.member-card {
  display: grid;
  justify-items: center;
  gap: 0.5714rem;
  padding: 1.2857rem;
  border-radius: 1.4286rem;
  color: var(--c-white);
  text-align: center;
  background: linear-gradient(135deg, var(--c-emerald-2) 0%, var(--c-teal-1) 60%, var(--c-forest-1) 100%);
}
.member-card .row-between { inline-size: 100%; }
.member-card p { margin: 0; }
.qr-code-txt {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 1.2rem;
  font-weight: 850;
  letter-spacing: .08em;
  background: var(--c-white-a18);
  padding: 0.2857rem 0.8571rem;
  border-radius: 71.3571rem;
}
.note-gap { margin-block-start: 0.7143rem; }
</style>

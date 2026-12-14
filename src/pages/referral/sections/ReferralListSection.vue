<script setup>
import { ref } from 'vue'
import { BaseBadge, BaseButton, BaseCard, BaseEmptyState, BaseIcon } from '@/components/base'
import { useI18n, useMemberFacade, useToast } from '@/composables'

const { isVi, t } = useI18n()
const { addReferralInvite, referral } = useMemberFacade()
const { notify } = useToast()
const inviteeName = ref('')

const TONES = ['lg-indigo', 'lg-emerald', 'lg-amber', 'lg-sky']

function addInvite() {
  if (!addReferralInvite(inviteeName.value)) return
  inviteeName.value = ''
  notify(t('referral.addedToast'))
}
</script>

<template>
  <BaseCard as="section" padded class="section ref-list-card stagger-in" style="--i: 2">
    <div class="row-between">
      <h2 class="h2">{{ t('referral.listTitle') }}</h2>
      <BaseBadge tone="blue">{{ referral.invited.length }}</BaseBadge>
    </div>

    <form class="add-bar" @submit.prevent="addInvite">
      <label class="grow">
        <span class="visually-hidden">{{ t('referral.nameLabel') }}</span>
        <input v-model="inviteeName" class="input add-input" :placeholder="t('referral.namePlaceholder')" autocomplete="off" />
      </label>
      <BaseButton type="submit" size="sm" class="add-btn">{{ t('common.add') }}</BaseButton>
    </form>

    <ul v-if="referral.invited.length" class="list">
      <li
        v-for="(person, idx) in referral.invited"
        :key="person.id || `${person.name}-${person.date || idx}`"
        class="inv-row"
      >
        <span class="lg-ico lg-sm" :class="TONES[idx % TONES.length]">
          <BaseIcon name="user" :size="18" />
        </span>
        <span class="grow">
          <strong>{{ person.name }}</strong>
          <small>{{ person.status }}</small>
        </span>
        <BaseBadge tone="gold">{{ person.status }}</BaseBadge>
      </li>
    </ul>
    <BaseEmptyState
      v-else
      icon="users"
      :title="isVi ? 'Chưa có lời mời nào' : 'No referrals yet'"
      :description="isVi ? 'Chia sẻ mã QR hoặc thêm tên nhà vườn để bắt đầu nhận thưởng.' : 'Share your QR code or add a grower to start earning rewards.'"
    />
  </BaseCard>
</template>

<style scoped>
.ref-list-card { border-radius: 1.7143rem; display: grid; gap: 0.8571rem; }
.h2 { font-size: 1.1657rem; font-weight: 800; }

.add-bar {
  display: flex;
  align-items: center;
  gap: 0.5714rem;
}
.add-bar .grow { flex: 1; min-inline-size: 0; }
.add-input { border-radius: 71.3571rem; padding-inline: 1.0714rem; }
.add-btn { border-radius: 71.3571rem; padding-inline: 1.1429rem; min-block-size: 3rem; }

.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5714rem; }
.inv-row {
  display: flex;
  align-items: center;
  gap: 0.7857rem;
  padding: 0.7143rem 0.8571rem;
  border-radius: 1.1429rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.inv-row .grow { flex: 1; min-inline-size: 0; }
.inv-row strong { display: block; font-size: 1.0057rem; font-weight: 740; }
.inv-row small { display: block; font-size: 0.8457rem; color: var(--ink-3); }
</style>

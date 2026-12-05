<script setup>
import { computed, ref } from 'vue'
import { BaseBadge, BaseButton, BaseCard, BaseIcon, BaseTabs } from '@/components/base'
import { useFormat, useI18n, useShare, useToast } from '@/composables'
import { LOCALES, STORE_INFO } from '@/constants'
import { authService, zaloService } from '@/services'
import { memberState } from '@/stores'

const { isVi, locale, t, setLocale } = useI18n()
const { notify } = useToast()
const { maskPhone } = useFormat()
const { shareContent } = useShare()

const langModel = computed({
  get: () => locale.value,
  set: (v) => setLocale(v),
})

const langItems = [
  { value: LOCALES.VI, label: 'Tiếng Việt' },
  { value: LOCALES.EN, label: 'English' },
]

const isFollowingOA = computed(() => Boolean(memberState.user.zaloOaFollowed))
const runtimeEnv = zaloService.getRuntimeEnv()
const envLabel = computed(() => {
  if (runtimeEnv === 'zmp') return 'Zalo Mini App'
  if (runtimeEnv === 'zalo-browser') return 'Zalo'
  return isVi.value ? 'Kết nối Zalo' : 'Zalo Ready'
})

const editingPhone = ref(false)
const phoneInput = ref('')

function startEditPhone() {
  phoneInput.value = memberState.user.phone || ''
  editingPhone.value = true
}

function savePhone() {
  const res = zaloService.updateZaloPhone(phoneInput.value)
  if (res.ok) {
    editingPhone.value = false
    notify(isVi.value ? `Đã liên kết SĐT Zalo ${res.data.phone}.` : `Linked Zalo phone ${res.data.phone}.`)
  } else {
    notify(res.error.message, 'error')
  }
}

async function onFollowOA() {
  if (isFollowingOA.value) {
    await zaloService.openOAChat({
      message: isVi.value
        ? `Chào ${STORE_INFO.zaloOA}, mình là hội viên ${memberState.user.name} (${memberState.referral.code}).`
        : `Hi ${STORE_INFO.zaloOA}, member ${memberState.user.name} (${memberState.referral.code}).`,
    })
    notify(t('account.zaloChatOpened'))
    return
  }

  const res = await zaloService.followOA({ openPage: true })
  if (res.ok) {
    if (res.data.bonusAwarded) {
      notify(t('account.zaloFollowedBonus', { pts: res.data.points }))
    } else {
      notify(t('account.zaloFollowed'))
    }
  }
}

async function onMessageOA() {
  await zaloService.openOAChat({
    message: isVi.value
      ? `Chào ${STORE_INFO.zaloOA}, mình là ${memberState.user.name}, cần tư vấn chăm sóc ${memberState.farm.crop.toLowerCase()}.`
      : `Hi ${STORE_INFO.zaloOA}, I am ${memberState.user.name} looking for ${memberState.farm.crop} care tips.`,
  })
  notify(t('account.zaloChatOpened'))
}

function onShareZalo() {
  const text = t('referral.shareText', { store: STORE_INFO.name, code: memberState.referral.code })
  shareContent({
    title: t('referral.shareTitle', { store: STORE_INFO.name }),
    text,
    fallbackText: text,
    copiedMsg: t('referral.copiedInvite'),
    errorMsg: t('referral.copyFailed'),
  })
}

function onLogout() {
  authService.logout()
  notify(isVi.value ? 'Đã đăng xuất tài khoản.' : 'Signed out.')
}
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
          <div class="oa-head-row">
            <h2 class="oa-title">{{ STORE_INFO.zaloOA }}</h2>
            <BaseBadge tone="blue" icon="check" :icon-size="11">{{ envLabel }}</BaseBadge>
          </div>
          <p class="muted small">{{ t('account.communityDesc') }}</p>
        </div>
      </div>

      <!-- Linked Zalo Phone Row -->
      <div class="zalo-phone-box">
        <div v-if="!editingPhone" class="zp-row">
          <div class="zp-info">
            <span class="zp-lbl">{{ isVi ? 'SĐT Zalo đã liên kết' : 'Linked Zalo Phone' }}</span>
            <strong>{{ maskPhone(memberState.user.phone) }}</strong>
          </div>
          <button type="button" class="zp-edit-btn" @click="startEditPhone">
            {{ isVi ? 'Cập nhật' : 'Update' }}
          </button>
        </div>
        <form v-else class="zp-form" @submit.prevent="savePhone">
          <input
            v-model="phoneInput"
            type="tel"
            inputmode="numeric"
            class="input zp-input"
            :placeholder="isVi ? 'Nhập SĐT Zalo (10 số)...' : 'Enter Zalo phone...'"
            autocomplete="tel"
          />
          <BaseButton type="submit" size="sm">{{ isVi ? 'Lưu' : 'Save' }}</BaseButton>
          <BaseButton type="button" variant="ghost" size="sm" @click="editingPhone = false">
            {{ isVi ? 'Hủy' : 'Cancel' }}
          </BaseButton>
        </form>
      </div>

      <!-- Primary Follow / Status + Quick Actions -->
      <div class="oa-actions">
        <BaseButton
          v-if="!isFollowingOA"
          block
          size="sm"
          icon="check"
          @click="onFollowOA"
        >
          {{ isVi ? 'Quan tâm Zalo OA (+15 điểm)' : 'Follow Zalo OA (+15 pts)' }}
        </BaseButton>
        <div v-else class="oa-followed-pill">
          <BaseIcon name="check" :size="14" />
          <span>{{ isVi ? 'Đã quan tâm Zalo OA Nông Dược HAI' : 'Following Nông Dược HAI Zalo OA' }}</span>
        </div>

        <div class="oa-sub-acts">
          <BaseButton variant="secondary" size="sm" icon="chat" @click="onMessageOA">
            {{ isVi ? 'Nhắn Zalo OA' : 'Chat OA' }}
          </BaseButton>
          <BaseButton variant="secondary" size="sm" icon="share" @click="onShareZalo">
            {{ isVi ? 'Mời bạn Zalo' : 'Share Zalo' }}
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <BaseCard padded class="logout-card stagger-in" style="--i: 6">
      <BaseButton variant="ghost" block size="sm" icon="back" class="logout-btn" @click="onLogout">
        {{ isVi ? 'Đăng xuất / Đổi tài khoản' : 'Sign out / Switch account' }}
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
.oa-head-row { display: flex; align-items: center; justify-content: space-between; gap: 0.4286rem; flex-wrap: wrap; margin-block-end: 0.2143rem; }
.oa-title { font-size: 1.0971rem; margin: 0; }
.oa-top p { margin: 0; }

.zalo-phone-box {
  padding: 0.6429rem 0.7857rem;
  border-radius: 1rem;
  background: var(--c-white-a85);
  border: 0.0714rem solid var(--line);
}
.zp-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5714rem; }
.zp-info { display: grid; gap: 0.1429rem; }
.zp-lbl { font-size: 0.7543rem; color: var(--ink-3); font-weight: 650; }
.zp-info strong { font-size: 0.9371rem; color: var(--ink); font-variant-numeric: tabular-nums; }
.zp-edit-btn {
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--green-200, var(--line-strong));
  background: var(--card);
  color: var(--green-700);
  font-size: 0.8rem;
  font-weight: 740;
  cursor: pointer;
}
.zp-form { display: flex; align-items: center; gap: 0.4286rem; }
.zp-input { flex: 1; min-inline-size: 0; padding: 0.4286rem 0.6429rem; font-size: 0.8914rem; }

.oa-actions { display: grid; gap: 0.5714rem; }
.oa-followed-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4286rem;
  padding: 0.5rem 0.7857rem;
  border-radius: 0.9286rem;
  background: var(--green-50);
  border: 0.0714rem solid var(--c-emerald-a28-14);
  color: var(--green-700);
  font-size: 0.8457rem;
  font-weight: 760;
}
.oa-sub-acts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.logout-card { padding-block: 0.5rem; }
.logout-btn { color: #dc2626 !important; font-weight: 760; }
</style>

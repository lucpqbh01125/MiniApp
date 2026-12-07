<script setup>
import { computed } from 'vue'
import { BaseBadge, BaseButton, BaseCard, BaseIcon } from '@/components/base'
import { useCountUp, useFormat, useI18n } from '@/composables'
import { APP_LIMITS, IMAGE_ASSETS, ROUTE_PATHS, UI_TIMING } from '@/constants'
import {
  availablePoints,
  completedMissionsCount,
  currentTier,
  memberState,
} from '@/stores'
import { getShortName, resolvePublicImage } from '@/utils'

const emit = defineEmits(['open-card', 'open-edit', 'open-scan'])

const { isVi, t } = useI18n()
const { fmtDate, fmtNumber, maskPhone } = useFormat()

const userInitial = computed(() => getShortName(memberState.user.name)[0] || 'A')
const animPoints = useCountUp(() => availablePoints.value, UI_TIMING.countUpDefaultDurationMs)
const recentActivityItems = computed(() =>
  Array.isArray(memberState.recentActivities)
    ? memberState.recentActivities.slice(0, APP_LIMITS.recentActivitiesPreviewCount)
    : [],
)

function activityMeta(text) {
  const normalizedText = String(text || '').toLowerCase()
  if (normalizedText.includes('đại diện') || normalizedText.includes('avatar')) return { icon: 'camera', tone: 'act-sky' }
  if (normalizedText.includes('hồ sơ') || normalizedText.includes('profile')) return { icon: 'user', tone: 'act-emerald' }
  if (normalizedText.includes('thích') || normalizedText.includes('like')) return { icon: 'heart', tone: 'act-rose' }
  if (normalizedText.includes('đánh giá') || normalizedText.includes('sao') || normalizedText.includes('review')) return { icon: 'star', tone: 'act-amber' }
  if (normalizedText.includes('đọc') || normalizedText.includes('bài')) return { icon: 'book', tone: 'act-teal' }
  if (normalizedText.includes('qr') || normalizedText.includes('giới thiệu')) return { icon: 'qr', tone: 'act-indigo' }
  if (normalizedText.includes('điểm') || normalizedText.includes('hạng')) return { icon: 'coin', tone: 'act-amber' }
  return { icon: 'sparkle', tone: 'act-emerald' }
}
</script>

<template>
  <BaseCard as="section" class="profile stagger-in" style="--i: 0">
    <div class="p-banner">
      <img
        :src="resolvePublicImage(IMAGE_ASSETS.PROFILE_BANNER)"
        alt=""
        class="p-banner-img"
        aria-hidden="true"
        width="960"
        height="540"
        decoding="async"
      />
      <span class="p-banner-scrim" aria-hidden="true"></span>
      <button type="button" class="p-edit-pill" @click="emit('open-edit')">
        <BaseIcon name="user" :size="12" />
        {{ isVi ? 'Sửa hồ sơ' : 'Edit profile' }}
      </button>
    </div>

    <div class="p-content">
      <div class="profile-top">
        <button type="button" class="big-av-btn" :aria-label="isVi ? 'Đổi ảnh đại diện' : 'Change avatar'" @click="emit('open-edit')">
          <img v-if="memberState.user.avatar" :src="memberState.user.avatar" :alt="memberState.user.name" class="big-av-img" decoding="async" />
          <span v-else class="big-av" :style="{ background: memberState.user.avatarTone }">{{ userInitial }}</span>
          <span class="cam-badge" aria-hidden="true"><BaseIcon name="camera" :size="11" /></span>
        </button>

        <div class="grow">
          <h1>{{ memberState.user.name }}</h1>
          <p class="muted small">
            {{ memberState.user.age ? `${memberState.user.age} ${isVi ? 'tuổi' : 'yrs'} · ` : '' }}{{ maskPhone(memberState.user.phone) }}
          </p>
        </div>
      </div>

      <p v-if="memberState.user.bio" class="bio-text">{{ memberState.user.bio }}</p>

      <div class="row wrap badges-row">
        <BaseBadge tone="gold" icon="crown" :icon-size="13">{{ t('account.tierBadge', { tier: t(currentTier.nameKey) }) }}</BaseBadge>
        <BaseBadge icon="check" :icon-size="13">{{ memberState.referral.code }}</BaseBadge>
        <BaseBadge v-if="memberState.user.referredBy" tone="blue" icon="users" :icon-size="12">
          {{ isVi ? 'GT bởi' : 'By' }} {{ getShortName(memberState.user.referredBy.name) }}
        </BaseBadge>
      </div>

      <!-- Color-Coded 2026 Bento KPI Strip -->
      <div class="bento-kpi">
        <RouterLink :to="ROUTE_PATHS.POINTS" class="kpi kpi-emerald">
          <span class="k-ic"><BaseIcon name="coin" :size="14" /></span>
          <b>{{ fmtNumber(animPoints) }}</b>
          <small>{{ t('nav.points') }}</small>
        </RouterLink>
        <RouterLink :to="ROUTE_PATHS.MISSIONS" class="kpi kpi-amber">
          <span class="k-ic"><BaseIcon name="sparkle" :size="14" /></span>
          <b>{{ completedMissionsCount }}/{{ memberState.missions.length }}</b>
          <small>{{ isVi ? 'Nhiệm vụ' : 'Missions' }}</small>
        </RouterLink>
        <RouterLink :to="ROUTE_PATHS.REFERRAL" class="kpi kpi-sky">
          <span class="k-ic"><BaseIcon name="users" :size="14" /></span>
          <b>{{ memberState.referral.invited.length }}</b>
          <small>{{ isVi ? 'Đã mời' : 'Invited' }}</small>
        </RouterLink>
      </div>

      <!-- QR Actions Row -->
      <div class="qr-acts">
        <BaseButton icon="qr" :icon-size="16" class="qr-btn" @click="emit('open-card')">
          {{ isVi ? 'Mã QR của tôi' : 'My QR Code' }}
        </BaseButton>
        <BaseButton variant="secondary" icon="camera" :icon-size="16" class="qr-btn" @click="emit('open-scan')">
          {{ isVi ? 'Quét mã QR' : 'Scan QR' }}
        </BaseButton>
      </div>

      <!-- iOS 2026 Recent Activity Timeline -->
      <div v-if="memberState.recentActivities.length" class="recent-box">
        <div class="r-head">
          <div class="r-head-l">
            <span class="r-head-ico"><BaseIcon name="clock" :size="13" /></span>
            <p class="r-lbl">{{ isVi ? 'Hoạt động gần đây' : 'Recent activity' }}</p>
          </div>
          <span class="r-cnt">{{ recentActivityItems.length }} {{ isVi ? 'mục' : 'items' }}</span>
        </div>

        <ul class="r-list">
          <li v-for="activityItem in recentActivityItems" :key="activityItem.id" class="r-item">
            <span class="r-ic" :class="activityMeta(activityItem.text).tone">
              <BaseIcon :name="activityMeta(activityItem.text).icon" :size="13" />
            </span>
            <div class="r-body">
              <span class="r-txt">{{ activityItem.text }}</span>
              <span class="r-date">{{ fmtDate(activityItem.date) }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </BaseCard>
</template>

<style scoped>
.profile { overflow: hidden; border-radius: 1.8571rem; max-inline-size: 100%; }
.p-banner {
  position: relative;
  block-size: 7.7143rem;
  overflow: hidden;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0.8571rem 1rem;
  background: var(--c-forest-4);
}
.p-banner-img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  object-position: center 42%;
  z-index: 0;
}
.p-banner-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, var(--c-forest-a24-11) 0%, var(--c-forest-a10-12) 50%, var(--c-forest-a44-13) 100%);
  pointer-events: none;
}
.p-edit-pill {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.1429rem;
  min-inline-size: auto;
  padding: 0.2857rem 0.8571rem;
  border-radius: 71.3571rem;
  background: var(--c-sky-a46-3);
  border: 0.0714rem solid var(--c-white-a42);
  backdrop-filter: blur(0.8571rem);
  -webkit-backdrop-filter: blur(0.8571rem);
  color: var(--c-white);
  font-size: var(--fs-xs);
  font-weight: 760;
}

.p-content {
  padding: 0 1.0714rem 1.1429rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.7857rem;
  min-inline-size: 0;
}
.p-content > * { min-inline-size: 0; }
.profile-top { display: flex; gap: 0.8571rem; align-items: flex-start; margin-block-start: -2.4286rem; min-inline-size: 0; }
.profile-top .grow { flex: 1; min-inline-size: 0; padding-block-start: 2.8571rem; }
.profile h1 { font-size: var(--fs-h2); font-weight: 840; }
.profile p { margin: 0.1429rem 0 0; font-size: var(--fs-sm); }

.big-av-btn {
  position: relative;
  z-index: 2;
  padding: 0;
  border: 0;
  background: transparent;
  inline-size: 4.8571rem;
  block-size: 4.8571rem;
  border-radius: 50%;
  flex: none;
}
.big-av, .big-av-img {
  inline-size: 4.8571rem;
  block-size: 4.8571rem;
  border-radius: 50%;
  border: 0.25rem solid var(--c-white);
  box-shadow: 0 0 0 0.1786rem var(--c-amber-1), 0 0.7143rem 1.7143rem var(--c-emerald-a28-14);
}
.big-av {
  display: grid;
  place-items: center;
  color: var(--c-white);
  font-size: 1.8286rem;
  font-weight: 850;
}
.big-av-img { object-fit: cover; }
.cam-badge {
  position: absolute;
  inset-inline-end: -0.1429rem;
  inset-block-end: -0.1429rem;
  inline-size: 1.7143rem;
  block-size: 1.7143rem;
  border-radius: 50%;
  background: var(--c-white);
  color: var(--green-700);
  display: grid;
  place-items: center;
  border: 0.1071rem solid var(--green-100);
  box-shadow: 0 0.2143rem 0.5714rem var(--c-black-a16);
}

.bio-text {
  margin: 0;
  font-size: 0.9143rem;
  color: var(--ink-2);
  line-height: 1.46;
}
.badges-row { gap: 0.4286rem; }

.bento-kpi { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5714rem; min-inline-size: 0; }
.kpi {
  padding: 0.7857rem 0.4286rem 0.7143rem;
  border-radius: 1.2143rem;
  border: 0.0714rem solid transparent;
  text-decoration: none;
  display: grid;
  justify-items: center;
  gap: 0.2143rem;
  text-align: center;
  min-inline-size: 0;
  transition: transform .16s var(--spring-bounce);
}
.kpi:active { transform: scale(.95); }
.k-ic { inline-size: 1.8571rem; block-size: 1.8571rem; border-radius: 50%; display: grid; place-items: center; background: var(--c-white-a85); }
.kpi b { font-size: 1.1886rem; font-weight: 850; font-variant-numeric: tabular-nums; line-height: 1.1; }
.kpi small { font-size: 0.7771rem; font-weight: 680; }
.kpi-emerald { background: linear-gradient(155deg, var(--c-emerald-5), var(--c-emerald-4)); border-color: var(--c-emerald-a20-15); }
.kpi-emerald .k-ic, .kpi-emerald b { color: var(--c-forest-1); }
.kpi-emerald small { color: var(--c-forest-5); }
.kpi-amber { background: linear-gradient(155deg, var(--c-gold-1), var(--c-gold-2)); border-color: var(--c-amber-a22-1); }
.kpi-amber .k-ic, .kpi-amber b { color: var(--c-amber-2); }
.kpi-amber small { color: var(--c-amber-7); }
.kpi-sky { background: linear-gradient(155deg, var(--c-sky-3), var(--c-sky-4)); border-color: var(--c-sky-a22-4); }
.kpi-sky .k-ic, .kpi-sky b { color: var(--c-sky-5); }
.kpi-sky small { color: var(--c-sky-6); }

.qr-acts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5714rem; min-inline-size: 0; }
.qr-btn { border-radius: 1.0714rem; min-inline-size: 0; padding-inline: 0.5714rem; font-size: 0.9143rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.recent-box {
  padding: 0.9286rem;
  border-radius: 1.4286rem;
  background: linear-gradient(165deg, var(--c-emerald-8) 0%, var(--c-emerald-9) 100%);
  border: 0.0714rem solid var(--c-forest-a8-14);
  box-shadow: inset 0 0.0714rem 0 var(--c-white-a90);
  display: grid;
  gap: 0.7857rem;
  min-inline-size: 0;
}
.r-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.r-head-l {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
}
.r-head-ico {
  inline-size: 1.7143rem;
  block-size: 1.7143rem;
  border-radius: 0.5714rem;
  background: var(--c-emerald-4);
  color: var(--c-forest-1);
  display: grid;
  place-items: center;
  flex: none;
}
.r-lbl {
  margin: 0;
  font-size: 0.9371rem;
  font-weight: 800;
  letter-spacing: -.015em;
  color: var(--ink);
  white-space: nowrap;
}
.r-cnt {
  padding: 0.1429rem 0.5714rem;
  border-radius: 71.3571rem;
  background: var(--c-white);
  border: 0.0714rem solid var(--c-forest-a10-15);
  color: var(--ink-3);
  font-size: 0.7543rem;
  font-weight: 740;
  white-space: nowrap;
}
.r-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5714rem;
  min-inline-size: 0;
}
.r-item {
  position: relative;
  display: grid;
  grid-template-columns: 2.2857rem minmax(0, 1fr);
  align-items: center;
  gap: 0.7143rem;
  block-size: 5.2143rem;
  min-block-size: 5.2143rem;
  max-block-size: 5.2143rem;
  padding: 0.6429rem 0.7857rem;
  border-radius: 1rem;
  background: var(--c-white);
  border: 0.0714rem solid var(--c-forest-a6-16);
  box-shadow: 0 0.1429rem 0.4286rem var(--c-forest-a4-17);
  overflow: hidden;
}
.r-ic {
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  border-radius: 0.7143rem;
  display: grid;
  place-items: center;
  flex: none;
}
.act-emerald { background: var(--c-emerald-5); color: var(--c-forest-1); }
.act-teal    { background: var(--c-teal-3); color: var(--c-teal-2); }
.act-amber   { background: var(--c-gold-1); color: var(--c-amber-2); }
.act-sky     { background: var(--c-sky-3); color: var(--c-sky-5); }
.act-rose    { background: var(--c-rose-5); color: var(--c-rose-2); }
.act-indigo  { background: var(--c-indigo-3); color: var(--c-indigo-4); }
.r-body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  block-size: 100%;
  min-inline-size: 0;
}
.r-txt {
  font-size: 0.8914rem;
  font-weight: 650;
  color: var(--ink);
  line-height: 1.24rem;
  block-size: 2.48rem;
  min-block-size: 2.48rem;
  max-block-size: 2.48rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.r-date {
  font-size: 0.7543rem;
  font-weight: 650;
  line-height: 1.1;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
</style>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton, BaseCard, BaseChipGroup, BaseEmptyState, BaseIcon } from '@/components/base'
import { NotificationItem } from '@/components/domain'
import { useI18n, useToast } from '@/composables'
import { NOTIFICATION_CATEGORIES, NOTIFICATION_FILTERS } from '@/constants'
import { notificationService } from '@/services'
import {
  notificationState,
  resetNotificationSimulator,
  toggleNotificationSimulator,
  unreadNotificationCount,
} from '@/stores'
import {
  isBrowserNotifActive,
  showBrowserNotification,
  soundEnabled,
  toggleBrowserNotifications,
  toggleSound,
} from '@/utils'

const router = useRouter()
const { t } = useI18n()
const { notify } = useToast()

const category = ref(NOTIFICATION_CATEGORIES.ALL)
const filters = computed(() =>
  NOTIFICATION_FILTERS.map((f) => {
    const unread = notificationService.list(f.value).filter((n) => n.unread).length
    return {
      value: f.value,
      label: t(f.labelKey),
      badge: unread,
    }
  }),
)
const items = computed(() => notificationService.list(category.value))

function onSelect(item) {
  notificationService.markRead(item.id)
  if (item.to) router.push(item.to)
}

function onMarkAll() {
  notificationService.markAllRead()
  notify(t('notifications.markAllToast'))
}

function onToggleSound() {
  const on = toggleSound()
  notify(on ? t('notifications.soundOnToast') : t('notifications.soundOffToast'))
}

async function onToggleBrowserNotif() {
  const res = await toggleBrowserNotifications()
  if (res.ok && res.enabled) {
    notify(t('notifications.browserNotifOnToast'))
    showBrowserNotification({
      title: t('notifications.title'),
      body: t('notifications.browserNotifOnToast'),
      tag: 'browser-notif-enabled',
    })
  } else if (res.ok && !res.enabled) {
    notify(t('notifications.browserNotifOffToast'))
  } else if (res.reason === 'denied') {
    notify(t('notifications.browserNotifDeniedToast'), 'error')
  } else if (res.reason === 'unsupported') {
    notify(t('notifications.browserNotifUnsupportedToast'), 'error')
  }
}

function onToggleSim() {
  const on = toggleNotificationSimulator()
  notify(on ? t('notifications.simOnToast') : t('notifications.simOffToast'))
}

function onResetSim() {
  resetNotificationSimulator()
  notify(t('notifications.simResetToast'))
}
</script>

<template>
  <section class="stack">
    <BaseCard padded class="n-summary stagger-in" style="--i: 0">
      <div class="n-sum-top">
        <span class="lg-ico lg-emerald"><BaseIcon name="bell" :size="20" /></span>
        <div class="grow">
          <strong>{{ t('notifications.title') }}</strong>
          <small class="muted">
            {{
              unreadNotificationCount > 0
                ? t('notifications.unreadCount', { count: unreadNotificationCount })
                : t('notifications.allRead')
            }}
          </small>
        </div>
        <BaseButton
          v-if="unreadNotificationCount > 0"
          variant="secondary"
          size="sm"
          icon="checkDouble"
          :icon-size="14"
          @click="onMarkAll"
        >
          {{ t('notifications.markAllBtn') }}
        </BaseButton>
      </div>

      <div class="n-prefs">
        <button type="button" class="pref-pill" :class="{ active: soundEnabled }" @click="onToggleSound">
          <BaseIcon :name="soundEnabled ? 'volume' : 'volumeOff'" :size="13" />
          {{ soundEnabled ? t('notifications.soundOn') : t('notifications.soundOff') }}
        </button>
        <button type="button" class="pref-pill" :class="{ active: isBrowserNotifActive }" @click="onToggleBrowserNotif">
          <BaseIcon name="bell" :size="13" />
          {{ isBrowserNotifActive ? t('notifications.browserNotifOn') : t('notifications.browserNotifOff') }}
        </button>
        <button type="button" class="pref-pill" :class="{ active: notificationState.sim.enabled }" @click="onToggleSim">
          <BaseIcon name="sparkle" :size="13" />
          {{ notificationState.sim.enabled ? t('notifications.simOn') : t('notifications.simOff') }}
        </button>
        <button type="button" class="pref-pill" @click="onResetSim">
          <BaseIcon name="refresh" :size="12" />
          {{ t('notifications.simReset') }}
        </button>
      </div>
    </BaseCard>

    <BaseChipGroup v-model="category" :items="filters" :label="t('notifications.title')" />

    <TransitionGroup v-if="items.length" name="list-stagger" tag="div" class="stack">
      <NotificationItem
        v-for="(item, idx) in items"
        :key="item.id"
        :item="item"
        class="stagger-in"
        :style="{ '--i': Math.min(idx, 8) }"
        @select="onSelect"
        @dismiss="(id) => notificationService.remove(id)"
      />
    </TransitionGroup>

    <BaseCard v-else padded>
      <BaseEmptyState icon="bell" :message="t('notifications.empty')" />
    </BaseCard>
  </section>
</template>

<style scoped>
.n-summary {
  display: grid;
  gap: 0.7143rem;
  border-radius: 1.5714rem;
}
.n-sum-top {
  display: flex;
  align-items: center;
  gap: 0.8571rem;
}
.n-summary .grow { flex: 1; min-inline-size: 0; }
.n-summary strong { display: block; font-size: 1.12rem; font-weight: 780; }
.n-summary small { display: block; font-size: 0.8686rem; }
.n-prefs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
  padding-block-start: 0.5714rem;
  border-block-start: 0.0714rem solid var(--line);
}
.pref-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line);
  background: var(--card);
  color: var(--ink-3);
  font-size: 0.8229rem;
  font-weight: 700;
  cursor: pointer;
}
.pref-pill.active {
  background: var(--c-emerald-5);
  border-color: var(--c-emerald-a35-9);
  color: var(--c-forest-1);
}
</style>

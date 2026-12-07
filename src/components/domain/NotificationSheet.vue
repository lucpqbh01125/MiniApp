<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton, BaseChipGroup, BaseEmptyState, BaseIcon } from '@/components/base'
import { useI18n, useToast } from '@/composables'
import { NOTIFICATION_CATEGORIES, NOTIFICATION_FILTERS, POLLING_PHASES, ROUTE_PATHS } from '@/constants'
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
import NotificationItem from './NotificationItem.vue'

const props = defineProps({
  open: Boolean,
})
const emit = defineEmits(['close', 'retry'])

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
const isDegraded = computed(
  () =>
    !notificationState.sync.isOnline ||
    [
      POLLING_PHASES.BACKOFF_FAST_1M,
      POLLING_PHASES.BACKOFF_MEDIUM_10M,
      POLLING_PHASES.BACKOFF_HIBERNATE,
      POLLING_PHASES.OFFLINE_PAUSED,
    ].includes(notificationState.sync.phase),
)

function onKeydown(e) {
  if (props.open && e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function onSelect(item) {
  notificationService.markRead(item.id)
  emit('close')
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

function openFullPage() {
  emit('close')
  router.push(ROUTE_PATHS.NOTIFICATIONS)
}
</script>

<template>
  <Transition name="ios-sheet">
    <div
      v-if="open"
      class="shell-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="t('notifications.title')"
      @click.self="emit('close')"
    >
      <section class="shell-sheet-panel n-panel">
        <span class="shell-sheet-handle" aria-hidden="true"></span>

        <header class="n-head">
          <h2>{{ t('notifications.title') }}</h2>
          <button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')">
            <BaseIcon name="close" :size="18" />
          </button>
        </header>

        <div class="n-top-controls">
          <div v-if="isDegraded" class="sync-banner" role="status" aria-live="polite">
            <BaseIcon name="alert" :size="15" />
            <span class="grow">
              {{
                notificationState.sync.phase === POLLING_PHASES.OFFLINE_PAUSED
                  ? t('notifications.offlinePaused')
                  : t('notifications.retryingIn', { sec: notificationState.sync.nextRetryInSec })
              }}
            </span>
            <button type="button" class="retry-pill" @click="emit('retry')">
              <BaseIcon name="refresh" :size="12" :class="{ spin: notificationState.sync.inFlight }" />
              {{ t('notifications.retryNow') }}
            </button>
          </div>

          <div class="n-bar">
            <span class="n-status" :class="{ zero: unreadNotificationCount === 0 }">
              {{
                unreadNotificationCount > 0
                  ? t('notifications.unreadCount', { count: unreadNotificationCount })
                  : t('notifications.allRead')
              }}
            </span>

            <button
              v-if="unreadNotificationCount > 0"
              type="button"
              class="mark-btn"
              @click="onMarkAll"
            >
              <BaseIcon name="checkDouble" :size="14" />
              {{ t('notifications.markAllBtn') }}
            </button>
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

          <BaseChipGroup v-model="category" :items="filters" :label="t('notifications.title')" class="n-chips" />
        </div>

        <div class="n-scroll">
          <TransitionGroup v-if="items.length" name="list-stagger" tag="div" class="n-list">
            <NotificationItem
              v-for="item in items"
              :key="item.id"
              :item="item"
              @select="onSelect"
              @dismiss="(id) => notificationService.remove(id)"
            />
          </TransitionGroup>

          <BaseEmptyState v-else icon="bell" :message="t('notifications.empty')" />
        </div>

        <footer class="n-foot-bar">
          <BaseButton variant="secondary" block size="sm" @click="openFullPage">
            {{ t('notifications.viewAllBtn') }}
          </BaseButton>
        </footer>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.n-panel {
  block-size: 76%;
  min-block-size: 76%;
  max-block-size: 76%;
}

.n-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
  padding: 0.4286rem 1rem 0.4286rem 1.2857rem;
  flex: none;
}
.n-head h2 { font-size: 1.2343rem; font-weight: 800; }

.n-top-controls {
  padding: 0 1.1429rem 0.5714rem;
  display: grid;
  gap: 0.5714rem;
  flex: none;
  border-block-end: 0.0714rem solid var(--line);
}

.sync-banner {
  display: flex;
  align-items: center;
  gap: 0.5714rem;
  padding: 0.6429rem 0.7857rem;
  border-radius: 1rem;
  background: var(--sand);
  color: var(--sand-700);
  font-size: 0.8457rem;
  font-weight: 680;
}
.sync-banner .grow { flex: 1; min-inline-size: 0; }
.retry-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  min-block-size: 2rem;
  min-inline-size: auto;
  padding: 0.2857rem 0.6429rem;
  border-radius: 71.3571rem;
  border: 0;
  background: var(--card);
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 750;
  flex: none;
}
.spin { animation: spin .8s linear infinite; }

.n-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.n-status {
  font-size: 0.8457rem;
  font-weight: 750;
  color: var(--green-700);
  background: var(--green-100);
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
}
.n-status.zero {
  background: var(--input-fill);
  color: var(--ink-3);
}
.mark-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.1429rem;
  min-inline-size: auto;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  border: 0;
  background: transparent;
  color: var(--green-600);
  font-size: 0.8686rem;
  font-weight: 700;
}
.mark-btn:hover { background: var(--green-50); }

.n-prefs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
}
.pref-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line);
  background: var(--card);
  color: var(--ink-3);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}
.pref-pill.active {
  background: var(--c-emerald-5);
  border-color: var(--c-emerald-a35-9);
  color: var(--c-forest-1);
}

.n-chips { margin: 0 -1.1429rem; }

.n-scroll {
  flex: 1;
  min-block-size: 0;
  overflow-y: auto;
  padding: 0.8571rem 1.1429rem;
  background: var(--bg);
  scrollbar-width: none;
}
.n-scroll::-webkit-scrollbar { display: none; }
.n-list { display: grid; gap: 0.6429rem; }

.n-foot-bar {
  padding: 0.7143rem 1.1429rem 1rem;
  background: var(--card-elevated);
  border-block-start: 0.0714rem solid var(--line);
  flex: none;
}
</style>

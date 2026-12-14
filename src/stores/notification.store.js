import { computed, reactive, watch } from 'vue'
import { APP_LIMITS, CHIME_KINDS, POLLING_PHASES, STORAGE_KEYS, UI_TIMING } from '@/constants'
import { playChime, showBrowserNotification } from '@/infra'
import { createInitialNotificationsForUser } from '@/mocks/notification.mock'
import { createId, safeStorageGet, safeStorageSet } from '@/utils'
import { activeUserId } from './member.store'

function loadNotifsForUser(userId) {
  const saved = safeStorageGet(`${STORAGE_KEYS.notificationsPrefix}${userId}`)
  if (Array.isArray(saved)) return saved
  return createInitialNotificationsForUser(userId)
}

function loadSimSettings() {
  const saved = safeStorageGet(STORAGE_KEYS.simSettings)
  if (saved && typeof saved === 'object') {
    return {
      enabled: saved.enabled !== false,
      stepIndex: Number(saved.stepIndex) || 0,
      usedIds: Array.isArray(saved.usedIds) ? saved.usedIds : [],
      resetNonce: 0,
    }
  }
  return { enabled: true, stepIndex: 0, usedIds: [], resetNonce: 0 }
}

export const notificationState = reactive({
  items: loadNotifsForUser(activeUserId.value),
  sheetOpen: false,
  onPage: false,
  sim: loadSimSettings(),
  sync: {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    phase: POLLING_PHASES.ONLINE_ACTIVE,
    nextRetryInSec: 0,
    inFlight: false,
    lastSuccessAt: null,
  },
})

let saveTimer = null
let pendingUserId = activeUserId.value

function persistNotificationsNow(targetUserId = pendingUserId || activeUserId.value) {
  clearTimeout(saveTimer)
  saveTimer = null
  safeStorageSet(`${STORAGE_KEYS.notificationsPrefix}${targetUserId}`, notificationState.items)
  safeStorageSet(STORAGE_KEYS.simSettings, notificationState.sim)
}

watch(
  () => notificationState.items,
  () => {
    clearTimeout(saveTimer)
    pendingUserId = activeUserId.value
    saveTimer = setTimeout(() => persistNotificationsNow(pendingUserId), UI_TIMING.notificationPersistDebounceMs)
  },
  { deep: true },
)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => persistNotificationsNow(activeUserId.value))
}

watch(
  () => notificationState.sim,
  () => {
    safeStorageSet(STORAGE_KEYS.simSettings, notificationState.sim)
  },
  { deep: true },
)

watch(
  activeUserId,
  (newId, oldId) => {
    if (oldId && saveTimer !== null) {
      persistNotificationsNow(oldId)
    } else {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    pendingUserId = newId
    notificationState.items.splice(0, notificationState.items.length, ...loadNotifsForUser(newId))
  },
  { flush: 'sync' },
)

export const unreadNotificationCount = computed(
  () => notificationState.items.filter((item) => item.unread).length,
)

export function markNotificationRead(id) {
  const found = notificationState.items.find((item) => item.id === id)
  if (found) found.unread = false
}

export function markAllNotificationsRead() {
  for (const item of notificationState.items) item.unread = false
}

export function removeNotification(notificationId) {
  const itemIndex = notificationState.items.findIndex((item) => item.id === notificationId)
  if (itemIndex >= 0) notificationState.items.splice(itemIndex, 1)
}

/**
 * Push a new notification with strict duplicate prevention and Section 5 sound rules:
 * - Never duplicates an existing dedupeKey.
 * - Plays sound ONLY if Notification Center / NotificationsPage is NOT open.
 */
export function pushNotification(payload, { silent = false } = {}) {
  if (payload.dedupeKey && notificationState.items.some((existingItem) => existingItem.dedupeKey === payload.dedupeKey)) {
    return null
  }
  const entry = {
    id: createId('n'),
    unread: true,
    createdAt: new Date().toISOString(),
    ...payload,
  }
  notificationState.items.unshift(entry)
  if (notificationState.items.length > APP_LIMITS.maxNotifications) {
    notificationState.items.length = APP_LIMITS.maxNotifications
  }

  const isViewingNotifs = notificationState.sheetOpen || notificationState.onPage
  if (!silent && !isViewingNotifs) {
    playChime(CHIME_KINDS.NOTIFICATION)
    showBrowserNotification({
      title: entry.title,
      body: entry.body,
      tag: entry.dedupeKey || entry.id,
      to: entry.to,
    })
  }
  return entry
}

export function toggleNotificationSimulator() {
  notificationState.sim.enabled = !notificationState.sim.enabled
  return notificationState.sim.enabled
}

export function resetNotificationSimulator() {
  notificationState.sim.stepIndex = 0
  notificationState.sim.usedIds = []
  notificationState.sim.resetNonce = (notificationState.sim.resetNonce || 0) + 1
}

export function resetNotifications() {
  notificationState.items.splice(
    0,
    notificationState.items.length,
    ...createInitialNotificationsForUser(activeUserId.value),
  )
  persistNotificationsNow(activeUserId.value)
}

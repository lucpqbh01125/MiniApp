import { computed, ref } from 'vue'
import { NOTIFICATION_CATEGORIES, NOTIFICATION_FILTERS } from '@/constants'
import { notificationService } from '@/services/notification.service'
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
import { useI18n } from './useI18n'
import { useToast } from './useToast'

/**
 * Shared notification filter, read-state, sound, browser push, and simulator controls
 * reused by NotificationSheet and NotificationsListSection.
 */
export function useNotificationControls() {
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

  function onDismiss(id) {
    notificationService.remove(id)
  }

  return {
    category,
    filters,
    items,
    notificationState,
    unreadNotificationCount,
    soundEnabled,
    isBrowserNotifActive,
    onMarkAll,
    onToggleSound,
    onToggleBrowserNotif,
    onToggleSim,
    onResetSim,
    onDismiss,
  }
}
